---
title: Metadata, plugin, audio analysis and auth providers
description: What the metadata, plugin, audio analysis and auth base classes ask of your code, and which providers to learn from.
sidebar:
  order: 5
---

These four provider types each subclass a base class in [`music_assistant/models/`](https://github.com/music-assistant/server/tree/dev/music_assistant/models). For the first three you pass a set of `ProviderFeature` values to the constructor, as for a music provider, and the server only calls the methods of the features in it.

## Metadata providers

A metadata provider fills in what the music sources leave out, such as artwork, biographies and lyrics. The metadata controller asks it when it refreshes an item: see [Library, sync and metadata](/architecture/library/).

- Subclass [`MetadataProvider`](https://github.com/music-assistant/server/blob/dev/music_assistant/models/metadata_provider.py).
- Declare `ARTIST_METADATA`, `ALBUM_METADATA`, `TRACK_METADATA` or `PLAYLIST_METADATA`, and implement the matching `get_artist_metadata()`, `get_album_metadata()`, `get_track_metadata()` or `get_playlist_metadata()`. Each returns `MediaItemMetadata`, or `None` when you have nothing.
- `priority` orders the providers, lower first. Set `is_local` for a provider that reads local storage instead of an online service, and report `rate_limited` while you hold requests back.
- Similar tracks and artists, artist top tracks and recommendations are optional features of their own.

There is no demo metadata provider. Learn from [`fanarttv`](https://github.com/music-assistant/server/tree/dev/music_assistant/providers/fanarttv) (artwork from an online service) or `lrclib` (lyrics).

## Plugin providers

A plugin adds a feature to the core. Subclass [`PluginProvider`](https://github.com/music-assistant/server/blob/dev/music_assistant/models/plugin.py) and pick the features:

| Feature | What you implement | Example |
|---|---|---|
| `AUDIO_SOURCE` | `get_audio_sources()` returns `AudioSource` items a player can play; `get_stream_details()` and, for a custom stream, `get_audio_stream()` deliver the audio | [`airplay_receiver`](https://github.com/music-assistant/server/tree/dev/music_assistant/providers/airplay_receiver) |
| `AI_QUERY` | `get_ai_engines()` and `ai_query()`; for images also `get_image_engines()` and `ai_generate_image()` | [`openai_compatible`](https://github.com/music-assistant/server/tree/dev/music_assistant/providers/openai_compatible) |
| `TTS` | `get_tts_engines()` and `get_tts_message()`, which returns `StreamDetails` with a URL or a local file that stays playable | [`openai_tts`](https://github.com/music-assistant/server/tree/dev/music_assistant/providers/openai_tts) |
| `SCROBBLE` | `on_media_item_played()`, which gets a progress report of what plays; `ScrobblerHelper` in `helpers/scrobbler.py` does the usual now-playing and scrobble handling | [`lastfm_scrobble`](https://github.com/music-assistant/server/tree/dev/music_assistant/providers/lastfm_scrobble) |

- **Audio sources.** `get_stream_details()` has no side effects, as the server also calls it to load ahead. Claim an exclusive source in `on_source_selected()` and release it in `on_source_unselected()`. The docstrings in [`media_capabilities.py`](https://github.com/music-assistant/server/blob/dev/music_assistant/models/media_capabilities.py) hold the streaming contract.
- **Pacing.** Set `needs_pacing` in the `StreamDetails` of a source that can deliver its audio faster than it plays, such as a decoder or a pipe that is filled as fast as it is read ([`spotify_connect`](https://github.com/music-assistant/server/tree/dev/music_assistant/providers/spotify_connect)): the server then holds it to playback speed, so it does not fill every buffer behind it and make a skip lag by seconds. Leave it off for audio that a sender pushes at playback pace, as in `airplay_receiver`. `needs_pacing` needs Music Assistant 2.12 or newer ([`min_server_version`](/providers/manifest/)).
- **Engines.** One plugin can offer several AI, image or speech engines, such as one per Home Assistant entity. The user picks one in the settings of the provider that uses it; your provider gets back the engine's own `id`. An AI plugin that can search the web itself also overrides `ai_query_with_web_search()`.
- **Ask an AI engine.** To use AI in your own provider, call `mass.ai.query_text_engine(prompt, timeout=...)`. It asks the default text engine, or the one you pass as `engine`, and protects an engine that fails or is called too often. It needs Music Assistant 2.12 or newer ([`min_server_version`](/providers/manifest/)).
- **Queue start.** Every plugin can implement `on_queue_start()`, without a feature. Right before newly enqueued media starts playing, the queue controller awaits it for each plugin, one after another. The items from `start_index` on have not gone to the player, so you can still change them. It returns nothing, so every plugin gets the same `start_index`, and playback starts there once all of them have returned. Keep it fast, as playback waits for it. If it raises, the error is logged and playback starts anyway. The queue DJ of [`ai_radio`](https://github.com/music-assistant/server/tree/dev/music_assistant/providers/ai_radio) plans the opening of a show there.
- **Search, browse and recommendations** are optional features of a plugin too.
- **Stored player ids.** A provider of any type that stores a player id resolves it with `mass.players.resolve_player_id()` where it reads it, as the player may have been merged into another one. The [players README](https://github.com/music-assistant/server/blob/dev/music_assistant/controllers/players/README.md#legacy-ids) covers legacy ids, `keep_player()` and `PLAYER_REMOVED`.

List `audio_source`, `ai`, `tts` or `scrobble` in `provides` of the [manifest](/providers/manifest/) when your provider has the matching feature in every config. A plugin can also add [menu actions](/providers/menu-actions/), [tools for AI assistants](/providers/mcp-tools/), a [page](/providers/pages/), a [visualizer](/providers/visualizers/) and [problems in the troubleshooter](/providers/troubleshooter-problems/).

Start from [`_demo_plugin_provider`](https://github.com/music-assistant/server/tree/dev/music_assistant/providers/_demo_plugin_provider): an audio source and a scrobbler, with a menu action, an MCP tool and a page.

## Audio analysis providers

An audio analysis provider listens to the audio itself. It reads the raw PCM of a track while it plays, or during a background scan, and derives data from it: loudness, tempo, beats and downbeats, key, energy or a fingerprint. It gets a copy of the decoded audio and never changes what is played.

The server keeps the results per item and per analysis provider in `audio_analysis.db` (see [Where data lives](/architecture/data/)). Other parts use them for volume normalization, smart crossfades, similar tracks and matching metadata.

The server has four of them, each with a page in the user documentation: [Loudness Analysis](https://www.music-assistant.io/audio-analysis/loudness-analysis/), [Smart Fades](https://www.music-assistant.io/audio-analysis/smart-fades/), [Sonic Analysis](https://www.music-assistant.io/audio-analysis/sonic-analysis/) and [AcoustID Lookup](https://www.music-assistant.io/audio-analysis/acoustid/).

Subclass [`AudioAnalysisProvider`](https://github.com/music-assistant/server/blob/dev/music_assistant/models/audio_analysis_provider.py) and implement:

- `_start_analysis()`: set up a session; return `False` to refuse it.
- `process_pcm_chunk()`: handle one chunk. Await all its work, as that holds the audio source back, and keep little in memory.
- `_finalize()`: return the `AudioAnalysisData`, or `None` to skip. The base class stores it and then calls `post_analysis()`.

Further:

- Raise `analysis_version` when your algorithm changes: tracks analyzed with an older version are analyzed again.
- Set `takes_analysis_audio = True` when you work on mono audio: you then get mono 32-bit float PCM of at most 48 kHz instead of the PCM of the stream, so you need no decoding or downmix of your own. An [analysis worker](https://github.com/music-assistant/server/blob/dev/music_assistant/controllers/streams/README.md#analysis-workers) can then run a built-in provider too: name the settings that change the result in `analysis_settings`. It needs Music Assistant 2.12 or newer ([`min_server_version`](/providers/manifest/)).
- `media_types` says what you are offered (tracks by default), `max_analysis_duration` skips longer items, and `has_unloadable_models` with `_load_models()` and `_free_models()` frees heavy models while idle.
- `post_analysis()` runs for playback and for background scans alike: it checks itself that `streamdetails.path` is a file it may write to.
- Background scans only cover local files, because of the [usage policy](https://github.com/music-assistant/.github/blob/main/USAGE_POLICY.md). Leave that restriction in place.

Start from [`_demo_audio_analysis_provider`](https://github.com/music-assistant/server/tree/dev/music_assistant/providers/_demo_audio_analysis_provider), and learn from [`loudness_analysis`](https://github.com/music-assistant/server/tree/dev/music_assistant/providers/loudness_analysis).

## Auth providers

An auth provider adds a way to sign in to Music Assistant that sends the browser elsewhere, such as Home Assistant or an identity provider that speaks OpenID Connect. Your provider verifies who signs in. The server does the rest: it keeps the pending sign-in, handles the callback, finds the user the identity is linked to and hands out the token. An auth provider lives in the server: the community catalog does not take this type.

Subclass [`AuthProvider`](https://github.com/music-assistant/server/blob/dev/music_assistant/models/auth_provider.py) and implement:

- `build_authorization_url()`: return the address the browser opens.
- `complete_authorization()`: turn what comes back on the callback into a verified `ExternalIdentity`.

Further:

- Both raise a `LoginFlowError` with the translation key of the reason when they can not. The user sees its message, so details go to the log.
- The label and the icon of the sign-in button, whether the sign-in works in the remote app and whether your provider creates users are optional members with a default.
- Override `resolve_user()` only when your provider keeps its own account links, as `hass_auth` does. By default the server looks up the user the identity is linked to, and creates one when `provisioning` allows it.
- You register nothing. An enabled auth provider loads before the server runs, and the login page shows its sign-in method while it is loaded and `sign_in_available` is true.

There is no demo auth provider. Learn from [`oidc`](https://github.com/music-assistant/server/tree/dev/music_assistant/providers/oidc) (OpenID Connect) and [`hass_auth`](https://github.com/music-assistant/server/tree/dev/music_assistant/providers/hass_auth) (Home Assistant). [Adding New Authentication Providers](https://github.com/music-assistant/server/blob/dev/music_assistant/controllers/webserver/README.md#adding-new-authentication-providers) in the webserver README holds the contract.
