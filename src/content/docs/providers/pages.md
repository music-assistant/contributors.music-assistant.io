---
title: Provider pages
description: Serve a page of your own, such as a small web interface, that the app shows inside Music Assistant.
sidebar:
  order: 9
---

A provider can serve a page of its own, such as a small web interface. You declare it in `page` in the manifest and serve it from `handle_page_request()`. The app offers it as an entry in its main menu, for each instance the user may use, when the user holds the scope of the page, and shows it inside the app.

## Declare the page

```json
"page": {
  "label": "Picture frame",
  "scope": "library.read",
  "icon": "mdi-image-frame"
}
```

- `label`, `scope` and `icon` follow the rules of a [menu action](/providers/menu-actions/). To translate the label, put it in the `strings.json` of the provider under `page.label`.
- A page that breaks a rule is left out with a warning in the log, and the provider loads without it. In the server, `check_manifests` fails on it.

## Serve the page

When a user chooses the entry, the app calls the API command `providers/open_page` with the instance. The server checks that the user may use the instance and holds the scope, and answers a fresh, short-lived address of the page's root, which the app loads. You register no route:

```python
async def handle_page_request(self, request: web.Request, path: str) -> web.StreamResponse:
    if path == "status":
        return web.json_response({"showing": self._current_item})
    return web.Response(text=PAGE_HTML, content_type="text/html")
```

- `path` is the part of the address after the page's root, `""` for the root itself. Return any aiohttp response, a streamed or WebSocket one included.
- The server calls it only while the user may still use the instance and holds the scope, and runs it as that user (`get_current_user()`).
- An address lapses after 15 minutes without a request and after 12 hours in any case (`PAGE_IDLE_TIMEOUT` and `PAGE_MAX_AGE` in [`provider_pages.py`](https://github.com/music-assistant/server/blob/dev/music_assistant/controllers/webserver/provider_pages.py)).
- The page runs sandboxed in an origin of its own. It gets no token or cookie and cannot reach the app, so it talks to your provider through relative URLs to its own sub-paths, such as a `fetch` that returns JSON.
- The server sets the security headers on every response and removes any cookie.
- A page may not offer downloads of provider audio ([usage policy](https://github.com/music-assistant/.github/blob/main/USAGE_POLICY.md)); the sandbox blocks downloads.

## In the app and in its own window

Every page opens inside the app, under a header with the icon, the label and the instance name of your provider (and a "Community" label for a community provider). There is no setting for it. The app loads your page into a frame and answers its requests itself, so the same page works whether the app talks to the server directly, through Home Assistant or through Remote Access.

The user can also open the page in its own window, from the menu in the header. You can send the user there yourself with a link with `target="_blank"` to one of your own paths. An older Music Assistant release opens a page in a tab and the mobile app opens it in the browser, so a page changed for the app keeps working there.

> [!NOTE]
> A page that does not follow the rules below breaks in the app, and its maintainer has to fix it. The header's "Open in its own window" keeps it usable until then.

### What your page must do

- Keep JavaScript and CSS inline. An external script or stylesheet, a web font and a `<link>` to one are blocked.
- Load data with `fetch` from your own paths only. Use relative paths such as `fetch("api/state")`, which resolve against `document.baseURI`, the address of the page including its query. Never build them from `location`, which is `about:srcdoc` in the app, and never start them with `/`: in the page's own window that goes to the server's root instead of your page.
- Show images inline (`data:` or `blob:`), through `fetch` and `URL.createObjectURL`, or from an `https` address. An `<img src>` to one of your own paths does not load.
- Use `history.pushState(state, "")` without a URL if you want the back button to step through your own views. A URL argument throws.
- Poll for changes with plain requests.

What the app sends on:

- The methods GET, POST, PUT, PATCH and DELETE, and only the headers `content-type` and `accept`. A body is at most 1 MiB; over Remote Access a whole request has to fit one message, about 48 KiB of body, or the page gets a 413.
- A redirect fails the request. Answer with the content.
- An encoded slash (`%2f` or `%5c`) in the path is refused. The query may hold one.

Blocked in the app: a request to any other origin, `XMLHttpRequest`, `EventSource` and `WebSocket`, a classic form post (`<form method="dialog">` works), downloads, and the clipboard for reading (writing works). A page that needs a WebSocket or a stream sends the user to its own window with a `target="_blank"` link; a page that moves with the music [needs neither](/providers/visualizers/).

A link to another path of your page opens that path in the app, a link to a fragment (`#part`) scrolls to it, and a link to another site opens in a tab. A page that leaves by setting `location.href` is removed and the user gets a Reload button.

### Look like the app

The app sets the colors of its theme as CSS variables on `:root`, before the first paint and again when the theme changes: `--ma-background`, `--ma-foreground`, `--ma-card`, `--ma-card-foreground`, `--ma-primary`, `--ma-primary-foreground`, `--ma-muted`, `--ma-muted-foreground`, `--ma-accent`, `--ma-accent-foreground`, `--ma-destructive`, `--ma-border`, `--ma-input`, `--ma-ring`, `--ma-radius` and `--ma-font-family`. `<html>` gets `data-ma-scheme="light"` or `"dark"`, and `color-scheme` is set.

```css
body {
  background: var(--ma-background, #fff);
  color: var(--ma-foreground, #111);
  font-family: var(--ma-font-family, sans-serif);
}
```

### Talk to the app

In the app, `window.musicAssistant` exists. Check for it, since it is missing in the page's own window:

```html
<button id="add" hidden>Add albums</button>
<script>
  if (window.musicAssistant) {
    musicAssistant.setTitle("Story builder");
    const button = document.getElementById("add");
    button.hidden = false;
    button.onclick = async () => {
      const uris = await musicAssistant.pick({ mediaTypes: ["album"], multiple: true });
      if (!uris.length) return;
      await fetch("add", { method: "POST", body: JSON.stringify({ uris }) });
      musicAssistant.toast("Added", "success");
    };
  }
</script>
```

| Call | What it does |
|---|---|
| `version` | `1`. |
| `pick({ mediaTypes, multiple })` | Opens the app's search in a dialog and answers the chosen item URIs, or `[]` when the user cancels. `mediaTypes` are searchable types and default to track, album, artist and playlist. Look the URIs up in your provider. A call while the picker is open answers `[]`. |
| `toast(message, type?)` | Shows a short message (200 characters at most). `type` is `info`, `success`, `warning` or `error`. At most one a second. |
| `setTitle(text)` | Shows the text after the page's label in the header (80 characters at most). |
| `openItem(uri)` | Opens the view of a Music Assistant media item. Only a media URI works, and it answers `false` for one it cannot open. |
| `navigate(path)` | Goes to a path of the app. It answers `false` for an external address. |
| `watchVisualizer({ types, player }, onFrame)` | Calls your function with the waveform, spectrum, loudness, peaks, beats or artwork colors of what plays, at the moment you hear them, and with how the whole track goes: see [Visualizers](/providers/visualizers/). |

A page that works without `window.musicAssistant` also works in its own window and on a server that opens pages in a tab.

A menu action can open your page at a path: see [Menu actions](/providers/menu-actions/#open-your-page).

The demo plugin, [`_demo_plugin_provider`](https://github.com/music-assistant/server/tree/dev/music_assistant/providers/_demo_plugin_provider), has a complete example page: the theme, its own requests, the picker and an Open button for an item.
