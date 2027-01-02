---
title: The manifest
description: Every field of a provider's manifest.json, what the server fills in itself, and the rules the checks apply.
sidebar:
  order: 6
---

Every provider has a `manifest.json` next to its code. The server reads it before the provider loads, to show the provider, to install its requirements and to know what it listens for.

```json
{
  "type": "music",
  "domain": "my_service",
  "name": "My Service",
  "description": "Play your playlists and albums from My Service.",
  "codeowners": ["@your-github-handle"],
  "provides": ["album", "playlist", "track"],
  "requirements": ["my-service-client==2.1.0"],
  "documentation": "https://music-assistant.io/music-providers/my-service/"
}
```

## Fields

The fields are those of `ProviderManifest` in the [models package](https://github.com/music-assistant/models/blob/main/music_assistant_models/provider.py), and `min_server_version`, which only the community catalog reads. The first five are required.

| Field | Type | What it is for |
|---|---|---|
| `type` | string | `music`, `player`, `metadata`, `plugin`, `audio_analysis` or `auth`. |
| `domain` | string | The unique id of the provider, such as `spotify`. In the server it matches the name of the folder. |
| `name` | string | The name users see. |
| `description` | string | One or two sentences users see. |
| `codeowners` | array of strings | The GitHub handles of the maintainers, each starting with `@`, at least one. |
| `stage` | string | `alpha`, `beta`, `stable`, `experimental`, `unmaintained` or `deprecated`. Defaults to `stable`. |
| `requirements` | array of strings | The Python packages the provider needs, in [PEP 508](https://peps.python.org/pep-0508/) syntax, such as `package==1.2.3`. A provider in the server may also use a direct reference, such as `name @ git+https://...`. |
| `min_server_version` | string | Only for the community catalog: the first Music Assistant version this version of the provider works with, as major and minor version, such as `2.12`. See [A version for newer servers only](/providers/building-a-provider/#a-version-for-newer-servers-only). |
| `documentation` | string | The URL of the user documentation of the provider. |
| `support_url` | string | An `https` URL where you take questions and bug reports, when not the support repository of Music Assistant. |
| `multi_instance` | boolean | Whether the provider can run more than once, such as for two accounts. Defaults to `false`. |
| `builtin` | boolean | Whether the provider is always configured and loaded. Defaults to `false`. |
| `allow_disable` | boolean | Whether a built-in provider can be switched off. Defaults to `true`. |
| `depends_on` | string | The domain of a provider that has to load first. |
| `icon` | string | The name of a [Material Design Icon](https://pictogrammers.com/library/mdi/) for the provider. |
| `mdns_discovery` | array of strings | The Zeroconf service types the provider listens for. |
| `upnp_discovery` | array of strings | The SSDP search targets the provider listens for. |
| `self_service` | boolean | Whether a user who is not an administrator may set up an instance as a music source of their own. Defaults to `true`. A provider whose setup reaches into the server itself, such as a folder on its disk, keeps it `true` only when its setup flow checks what the user picks against what that user may use (the Local files setup flow checks every folder with `mass.storage.can_hold_music_source()`); otherwise set it to `false`. |
| `credits` | array of strings | Credits for the libraries or icons the provider uses, in Markdown. |
| `provides` | array of strings | What the provider offers, for discovery only, such as the filters of the Marketplace. A music provider lists media types: `artist`, `album`, `track`, `playlist`, `radio`, `podcast`, `audiobook`, `sound_effect`. One that the user sets up for one kind of content, such as a folder of music or of audiobooks, lists every kind it can be set up for. A plugin lists main features: `audio_source`, `ai`, `tts`, `scrobble`, `assistant`, `visualizer`, `recommendations`, `fun`. A player provider can list `audio_source`. |
| `menu_actions` | array of objects | Entries in the menu of a media item: see [Menu actions](/providers/menu-actions/). |
| `mcp_tools` | array of objects | Tools for AI assistants: see [Tools for AI assistants](/providers/mcp-tools/). |
| `page` | object | A page of the provider in the main menu of the app: see [Provider pages](/providers/pages/). |

A provider with the `AUDIO_SOURCE`, `AI_QUERY`, `TTS` or `SCROBBLE` feature in every config lists the matching value in `provides`. What a provider does at runtime always comes from its code.

## Fields the server fills in

Do not put these in the manifest:

- `tier`: `core` for a provider that ships with the server, `community` for one from the community catalog.
- `icon_images`: the icons found in the folder: `icon`, `icon_dark` and `icon_monochrome`, each as `.svg` or `.png`, SVG first.
- `has_setup_flow`: set when the folder has a `setup_flow.py`.

## Config entries

The options of a provider are not in the manifest. They are built in code by `get_config_entries()` and read with `self.config.get_value(key)`. A login or other one-time input comes from the setup flow: see [Setup flows](/providers/setup-flows/).

## Checks

- In the server, [`scripts/check_manifests.py`](https://github.com/music-assistant/server/blob/dev/scripts/check_manifests.py) runs in pre-commit and CI. It fails on a missing required field, a `domain` that differs from the folder, a `tier`, a `support_url` that is not `https`, a `provides` value that does not fit the type, and a menu action, MCP tool or page that breaks its rules.
- When the server reads a manifest, it leaves out a menu action, MCP tool or page that breaks its rules, with a warning in the log, and loads the provider without it.
- The community catalog does not take a provider of type `auth`.
- A provider in the community catalog may only use requirements that are a package name with optional extras and version specifiers: no URLs, environment markers or options. Each must come as wheels for Linux amd64 and arm64. A package that few others use, such as one of your own, needs an exact version (`my-package==1.2.3`) and has to be a single pure Python wheel. The registry lists the other limits in [What a provider needs](https://github.com/music-assistant/community-catalog/blob/main/MAINTAINING.md#what-a-provider-needs).
