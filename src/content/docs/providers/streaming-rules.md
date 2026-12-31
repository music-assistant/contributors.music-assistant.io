---
title: Rules for providers that stream
description: What the code of a provider that talks to a music service must do, with the names to look for in the code.
sidebar:
  order: 12
---

Music Assistant plays music to the user's own speakers; it is not a way to download or keep copies of it. A provider that talks to a music service follows these rules in its code. The [usage policy](https://github.com/music-assistant/.github/blob/main/USAGE_POLICY.md) gives the reasons, and a change that weakens one of them is not accepted.

## Sign in as the user

- Fetch audio the way an ordinary client does, with the account the user configured. Do not bypass a subscription tier or regional availability.
- Where the service protects its audio, get the key or licence the way its own client does, for that account, and decode only to play. Pass the key in `StreamDetails.decryption_key` (`StreamType.ENCRYPTED_HTTP`). Skip an item the account has no licence for.

## Be a careful client of the API

- **Throttle.** Every request goes through a throttler set to what the service tolerates, and you report a 429 to it with the wait the service asks for: see [the throttler](/providers/caching-and-throttling/#the-throttler).
- **Priority.** Leave the priority to the server, which sets it where a request starts; set it only for background work your provider starts itself: see [priorities](/providers/caching-and-throttling/#priorities).
- **Cache.** Answer a lookup that repeats from the cache instead of asking the service again: see [the cache](/providers/caching-and-throttling/#the-cache).
- **No catalogue walks.** One user action or background job never sends a request per album, track or page of an artist's discography or of a service listing. Never build what the service has no endpoint for that way: without an artist tracks endpoint, do not declare `ProviderFeature.ARTIST_TRACKS` (artist top tracks, `ARTIST_TOPTRACKS`, is a feature of its own). Paging through the user's own library, through the throttler, is fine.
- **Cap artist albums.** A listing of an artist's albums stops at `ARTIST_ALBUMS_LIMIT` releases per request (100, in [`models/music_provider.py`](https://github.com/music-assistant/server/blob/dev/music_assistant/models/music_provider.py)). It loads the service's next page only when the user scrolls past its end, at most `MAX_LISTING_EXTENSIONS` pages per request (2, in [`controllers/music/constants.py`](https://github.com/music-assistant/server/blob/dev/music_assistant/controllers/music/constants.py)). Only a service that returns an artist's releases newest first overrides `get_artist_albums_page()`, which returns one page and a token for the next one; without it the listing ends at the first page.
- **Cap artist tracks.** A listing of an artist's tracks stops at `ARTIST_TRACKS_LIMIT` tracks (100, in [`models/music_provider.py`](https://github.com/music-assistant/server/blob/dev/music_assistant/models/music_provider.py)).
- **Leave the audio of other providers to the server.** Never call `get_stream_details()` or `get_audio_stream()` of another provider: only the server itself asks for audio, as it picks a source the user may use and keeps to the number of streams an account may run. From Music Assistant 2.12 on, the server refuses such a call from a community provider. The exception is a provider with the user's own files (`allow_file_download`). To play something, hand it to the queue (`mass.player_queues.play_media()`). When your provider needs the audio itself, [ask the server for it](/providers/music-provider/#the-audio-of-another-provider). To analyze what plays, build an [audio analysis provider](/providers/other-providers/#audio-analysis-providers). To move along with it, on a page or with lights, use the [data for visualizers](/providers/visualizers/). Do not read the playback buffer of the playing item yourself. There is no need to fetch a track in advance: the server gets the next one of a queue ready itself, and the audio analysis providers that are set up read it then.

## Keep the audio inside the server

- **The stream address stays in `StreamDetails`.** Its `path` is never serialized. Never put the address on a media item, in an API result or behind a route that hands it to a caller.
- **Hand out a stream, never a track.** Never answer a browser or an app with the audio as the service sends it, or with a whole decoded track: what a player gets is the server's stream, at playback speed. Only [the user's own files](/providers/music-provider/#copy-the-users-own-files) may be copied.
- **Keep nothing decoded.** Return a stream, never audio written to disk or kept in a cache.
- **Respect the service's stream limit.** `max_concurrent_streams` on `MusicProvider` has a default for a streaming provider (`DEFAULT_MAX_CONCURRENT_STREAMS`). Where the service states how many streams one account may run at once, override it with that number.

> [!WARNING]
> A provider that hammers a service puts the account of every Music Assistant user of that service at risk, not only yours.
