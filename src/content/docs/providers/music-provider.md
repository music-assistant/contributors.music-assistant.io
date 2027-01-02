---
title: Build a music provider
description: Write a provider that adds a source of music, from its class and features to library sync and playback.
sidebar:
  order: 3
---

A music provider adds a source of music: a streaming service, a radio directory, a media server or your own files. This page covers what the server asks of its code.

Start from [`_demo_music_provider`](https://github.com/music-assistant/server/tree/dev/music_assistant/providers/_demo_music_provider): it has the methods most providers need, each with a comment that says when the server calls it and what it returns. The docstrings of the base class cover the rest. A provider that talks to an online service also follows the [rules for providers that stream](/providers/streaming-rules/), and [caches and throttles its requests](/providers/caching-and-throttling/).

## The class

Your provider subclasses [`MusicProvider`](https://github.com/music-assistant/server/blob/dev/music_assistant/models/music_provider.py). `__init__.py` has a module-level `setup()` that returns the instance:

```python
SUPPORTED_FEATURES = {
    ProviderFeature.SEARCH,
    ProviderFeature.LIBRARY_TRACKS,
    ProviderFeature.ARTIST_ALBUMS,
}


async def setup(
    mass: MusicAssistant, manifest: ProviderManifest, config: ProviderConfig
) -> ProviderInstanceType:
    """Initialize provider(instance) with given configuration."""
    return MyMusicProvider(mass, manifest, config, SUPPORTED_FEATURES)
```

- `setup()` creates the instance and passes it the features. Preflight checks are allowed; it must return the instance.
- `handle_async_init()` runs after the config is loaded: connect and sign in there. Raise `LoginFailed` for wrong credentials, so the user sees it and the server does not retry.
- `get_config_entries()` returns the options. A login or other one-time input comes from a setup flow: see [Setup flows](/providers/setup-flows/).
- `unload(is_removed)` closes connections and stops tasks.

## Features

The set of `ProviderFeature` values you pass to the constructor says what your provider can do. The server only calls a method when its feature is in the set: `search()` for `SEARCH`, `get_library_tracks()` and `get_track()` for `LIBRARY_TRACKS`, `get_artist_albums()` for `ARTIST_ALBUMS`. The demo provider names the feature at every method. Do not override the `supported_features` property.

A recommendation row (`RECOMMENDATIONS`) is off until the user turns it on: leave `enabled_by_default=False`. In the server, a row that is on for every user needs the agreement of the core team.

`provides` in the [manifest](/providers/manifest/) lists the media types a user looks for your provider under, such as `["podcast", "audiobook"]` for an audiobook server or `["radio"]` for a radio directory. Leave out a media type that depends on the user's account. A provider that the user sets up for one kind of content, such as a folder of music or of audiobooks, lists every kind it can be set up for. The Marketplace filters on it before the provider is loaded; what the provider does at runtime always comes from its code. A test fails when a built-in provider lists a media type it has no method for.

## Library sync

The server syncs the user's library with each provider on a schedule: once a day for a streaming service, every 12 hours for any other source, unless the user picks another schedule. See [Library, sync and metadata](/architecture/library/) for what happens to the items.

- `sync_library(media_type)` iterates the generator of that type: `get_library_artists()`, `get_library_albums()`, `get_library_tracks()`, `get_library_playlists()`, `get_library_radios()`, `get_library_audiobooks()` or `get_library_podcasts()`.
- Yield every item in the user's library on every run. The server works out what was added and what was removed.
- When a generator skips an item because of an error, call `report_skipped_sync_item()`, so the item is not taken for removed.
- Return a cheap marker of a listing from `get_library_sync_marker(media_type)` when the service gives you one in a request or two, such as the total and the id of the newest item. A scheduled sync then skips a listing whose marker did not change; a sync the user starts, and one a week, still reads everything. Return `None` for a listing whose items can change without it, such as playlists.
- Let other tasks run while you read a long listing, as the server has one event loop that also feeds the players: put `await asyncio.sleep(0)` in the loop, or read a whole async listing with `collect_cooperatively()` from `helpers/util.py`.
- When the service knows the rating the user gave an item, put it in `metadata.rating` as half a star to five stars (0.5 to 5.0), never a community score, and return `True` from `provides_ratings`. The sync stores it and follows a changed one. It needs Music Assistant 2.12 or newer ([`min_server_version`](/providers/manifest/)).
- Return `True` from `library_tracks_are_likes` when a like on the service is the track being in the library, such as Spotify's Liked Songs. The tracks then arrive as favorites on an account of one person. From Music Assistant 2.12 on.
- Podcasts are synced, their episodes are not: the server asks `get_podcast_episodes()` when it needs them.
- Override `sync_library()` only when you need control over the sync itself.

## Playback

Playback has two steps:

1. `get_stream_details(item_id, media_type)` returns `StreamDetails`: the `stream_type`, the `audio_format` as far as you know it, and for most types the `path` (a URL or a local file). The server also calls it to load the next item ahead of time, so it has no side effects: report playback to the service in `on_stream_started()` and `on_streamed()`.
2. Only for `StreamType.CUSTOM`, the server calls `get_audio_stream(streamdetails, seek_position)`, an async generator that yields the audio bytes. For every other type the server opens `path` itself.

A sound effect can also be a custom stream that follows the music, as the audio overlay of a queue: raw PCM that is mixed into the queue `streamdetails.queue_id`. [Audio Overlay](https://github.com/music-assistant/server/blob/dev/music_assistant/controllers/streams/README.md#audio-overlay) in the streams README has the contract. It needs Music Assistant 2.12 or newer ([`min_server_version`](/providers/manifest/)).

Three providers to learn from:

- [Spotify](https://github.com/music-assistant/server/blob/dev/music_assistant/providers/spotify/README.md): a custom stream, read from an external program (librespot, or Spotify's own soloist client).
- [YouTube Music](https://github.com/music-assistant/server/blob/dev/music_assistant/providers/ytmusic/__init__.py): an HTTP URL that expires. It sets `expiration` from the URL, so the server asks for fresh details before the URL lapses.
- [Qobuz](https://github.com/music-assistant/server/blob/dev/music_assistant/providers/qobuz/__init__.py): an HTTP URL with the exact format from the service, and playback reported back in `on_stream_started()`.

## The audio of another provider

Some providers need the audio of an item that another provider has, such as an audiobook made from the tracks of an album. Ask the server for it with `mass.streams.get_item_stream()`, which any provider can call:

```python
from contextlib import aclosing

from music_assistant_models.enums import ContentType
from music_assistant_models.media_items import AudioFormat

# also the audio_format of the StreamDetails your provider returns
PCM_FORMAT = AudioFormat(
    content_type=ContentType.PCM_S16LE, sample_rate=44100, bit_depth=16, channels=2
)

async def get_audio_stream(self, streamdetails, seek_position=0):
    stream = self.mass.streams.get_item_stream(
        "library://track/123", PCM_FORMAT, seek_position, streamdetails.queue_id
    )
    async with aclosing(stream):
        async for chunk in stream:
            yield chunk
```

- You get the plain audio of one track, audiobook or podcast episode in the format you ask for: raw PCM, WAV, FLAC, MP3 or AAC. The `bit_rate` of the format sets the bit rate of MP3 and AAC in kbit/s. Without a format you get raw PCM of 16 bit, 44.1 kHz and stereo. The header of a WAV or FLAC tells no length.
- It comes at playback speed after a head start of at most a minute. A service that delivers at playback speed itself gives none.
- Pass the queue the audio is for. The server then uses the music sources of the user the queue plays for, else those of the user who made the request.
- Close the stream when you stop before its end, as `aclosing()` does here: while it is open it can keep a stream of the user's account in use.
- An error comes when you read the stream, not when you ask for it, such as `ProviderStreamLimitError` when the account has no stream to spare.
- It needs Music Assistant 2.12 or newer, so a version of a community provider that uses it sets [`min_server_version`](/providers/manifest/) to `2.12`.

A community provider that calls `get_stream_details()` or `get_audio_stream()` of another provider gets a `ProviderPermissionDenied` error from 2.12 on. Only a provider with the user's own files (`allow_file_download`) still answers.

### Copy the user's own files

A provider that copies music to a device, which then plays it without Music Assistant, uses `mass.streams.get_item_download()`, also from 2.12 on. It takes the same items and formats and gives the audio as fast as the file can be read:

```python
import asyncio

# small enough for a device with little space
MP3_FORMAT = AudioFormat(content_type=ContentType.MP3, bit_rate=128)

async def copy_item(self, uri, file):
    async for chunk in self.mass.streams.get_item_download(uri, MP3_FORMAT):
        await asyncio.to_thread(file.write, chunk)
```

Only the user's own files can be copied: local files, WebDAV and cloud drives. An item that only a music service has gives a `MediaNotFoundError`, as [our usage policy](https://github.com/music-assistant/.github/blob/main/USAGE_POLICY.md) does not allow a copy of it.

## Podcast episodes

Set the `position` of each episode so that the oldest has the lowest number and the newest the highest. The episode list is sorted on it, and "play from here" queues the selected episode and everything newer. Rank on the publication date with `rank_episodes_by_date()` in [`podcast_parsers.py`](https://github.com/music-assistant/server/blob/dev/music_assistant/helpers/podcast_parsers.py), not on the order your API returns them, and leave `position` at 0 where it is unknown.

## Stored image paths

An image path that is not a URL, such as a cover id that your `resolve_image()` fetches from the service, is dropped when it is read back from a playlist file, because a stored path could point at a local file. When your `resolve_image()` only looks such a path up in your own service, override `accepts_stored_image_path()` to accept the paths your service uses; `resolve_image()` must then return image data or a remote URL for them. [Plex](https://github.com/music-assistant/server/blob/dev/music_assistant/providers/plex/__init__.py) is an example. Accepting every non-empty path is only safe when `resolve_image()` sends it to your service and uses it for nothing else, as [OpenSubsonic](https://github.com/music-assistant/server/blob/dev/music_assistant/providers/opensubsonic/sonic_provider.py) does with its cover art ids.
