---
title: Rules for providers that stream
description: What the code of a provider that talks to a music service must do, with the names to look for in the code.
sidebar:
  order: 10
---

Music Assistant plays music to the user's own speakers; it is not a way to download or keep copies of it. A provider that talks to a music service follows these rules in its code. The [usage policy](https://github.com/music-assistant/.github/blob/main/USAGE_POLICY.md) gives the reasons, and a change that weakens one of them is not accepted.

## Sign in as the user

- Fetch audio the way an ordinary client does, with the account the user configured. Do not bypass a subscription tier or regional availability.
- Where the service protects its audio, get the key or licence the way its own client does, for that account, and decode only to play. Pass the key in `StreamDetails.decryption_key` (`StreamType.ENCRYPTED_HTTP`). Skip an item the account has no licence for.

## Be a careful client of the API

- **Throttle.** Put a `ThrottlerManager` with `@throttle_with_retries`, or a `Throttler`, in front of the API ([`helpers/throttle_retry.py`](https://github.com/music-assistant/server/blob/dev/music_assistant/helpers/throttle_retry.py)), set to what the service tolerates. On a 429, raise `RateLimited` with the `Retry-After` of the service as `backoff_time` (`parse_retry_after()` reads it): the throttler then holds back every request of the provider instead of retrying into the limit.
- **Priority.** The throttler serves playback first, user actions second and background work last, and background work uses at most half of the rate limit (`LOW_PRIORITY_SHARE`). The server sets the priority where a request starts, so you normally leave it alone.
- **Cache.** Put `@use_cache` ([`controllers/cache/helpers.py`](https://github.com/music-assistant/server/blob/dev/music_assistant/controllers/cache/helpers.py)) on lookups that repeat, instead of asking the service again.
- **No catalogue walks.** One user action or background job never sends a request per album, track or page of an artist's discography or of a service listing. Never build what the service has no endpoint for that way: without an artist tracks endpoint, do not declare `ProviderFeature.ARTIST_TRACKS` (artist top tracks, `ARTIST_TOPTRACKS`, is a feature of its own). Paging through the user's own library, through the throttler, is fine.
- **Cap artist albums.** A listing of an artist's albums stops at `ARTIST_ALBUMS_LIMIT` releases (100, in [`models/music_provider.py`](https://github.com/music-assistant/server/blob/dev/music_assistant/models/music_provider.py)).

## Keep the audio inside the server

- **The stream address stays in `StreamDetails`.** Its `path` is never serialized. Never put the address on a media item, in an API result or behind a route that hands it to a caller.
- **Keep nothing decoded.** Return a stream, never audio written to disk or kept in a cache.
- **Respect the service's stream limit.** `max_concurrent_streams` on `MusicProvider` has a default for a streaming provider (`DEFAULT_MAX_CONCURRENT_STREAMS`). Where the service states how many streams one account may run at once, override it with that number.

> [!WARNING]
> A provider that hammers a service puts the account of every Music Assistant user of that service at risk, not only yours.
