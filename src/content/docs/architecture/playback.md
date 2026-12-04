---
title: From play to sound
description: What happens between "play this album on that speaker" and audio coming out, through the queue, the stream server, the audio buffer and the player provider.
sidebar:
  order: 5
---

This page follows one request, "play this album on that speaker", through the server until audio comes out. It helps you see which controller does which step, so you know where a playback problem or a change belongs.

## The path of the audio

```mermaid
flowchart TD
  PM["player_queues/play_media"] --> RES["Queue items<br/>queue_loader, media_resolver"]
  RES --> SD["get_stream_details<br/>music provider returns StreamDetails"]
  SD --> SRC["get_media_stream<br/>ffmpeg decodes to raw PCM"]
  SRC --> BUF["AudioBuffer<br/>raw PCM"]
  RES --> PLAY["mass.players.play_media<br/>picks the output protocol"]
  PLAY -->|"speaker fetches a URL"| URL["resolve_stream_url<br/>/single or /flow"]
  PLAY -->|"provider takes PCM"| GS["mass.streams.get_stream"]
  BUF --> ITEM["Per-item processing<br/>normalization, fades, crossfade"]
  URL --> ITEM
  GS --> ITEM
  ITEM -->|"HTTP"| ENC["ffmpeg output step<br/>DSP, encode, pacing"]
  ITEM -->|"PCM"| PROV["Player provider<br/>DSP, own transport"]
  ENC --> DEV1["Chromecast, DLNA, Sonos ..."]
  PROV --> DEV2["AirPlay, Sendspin ..."]
```

### How to read this

1. **The queue.** The `player_queues/play_media` command resolves the album into tracks and loads them into the player's queue as `QueueItem`s. Before it tells the player to play, it loads the first item: it gets its stream details and starts filling its buffer.
2. **Stream details.** `get_stream_details` asks the music provider for `StreamDetails`: where the audio comes from and in which format. A track in the library can have several copies (a local file, two streaming services). The streams controller ranks them and tries them in order.
3. **To raw PCM.** `get_media_stream` opens the source and runs ffmpeg to decode it to raw PCM. Every stream from a music provider holds one of its stream slots (`acquire_stream_slot`), so the server never opens more streams than the service allows (`max_concurrent_streams`).
4. **The buffer.** The PCM goes into an `AudioBuffer`. It holds unprocessed audio, so a reconnect, or a seek within what is buffered, does not fetch it from the service again. A live audio source bypasses the buffer. Analysis providers read the same buffer, for example to measure loudness.
5. **Per-item processing.** When audio is read from the buffer, the filters for that item are applied: volume normalization, a fade-in, playback speed. Crossfade and smart fades mix the end of one track into the next.
6. **Output.** Here the path splits on the protocol the player controller picked:
   - A speaker that **fetches a URL** gets one from `resolve_stream_url`, on the stream server of the streams controller. When it asks for that URL, a final ffmpeg step applies the player's DSP, encodes to the format the speaker wants, and paces the output.
   - A provider that **takes PCM** calls `mass.streams.get_stream` and gets processed PCM without the output step. It applies the player's DSP itself (`get_player_output_plan`) and sends the audio over its own protocol.

The stream server is a separate HTTP server (port 8097 by default) without authentication or TLS, because many speakers cannot handle either. Each stream URL carries a session id that the server checks instead.

## Single item or flow mode

A speaker either plays one stream per queue item, or one long stream for the whole queue. The playback method setting of the player decides (`PlaybackMethod` in `music_assistant/constants.py`):

- **Track by track, started by Music Assistant** (`TRACK_BY_TRACK`). Each item has its own URL (`/single/...`). The player gets no next item: when it goes idle at the end of an item, the queue starts the next one. A device that asks for each next item itself (`PlayerProtocol.requests_next_item`) is left alone.
- **Track by track, queued on the player** (`PLAYER_QUEUE`). Each item has its own URL too. While an item plays, the queue hands the player the next one (`enqueue_next_media`), so the speaker plays on by itself without a gap.
- **Continuous stream** (`CONTINUOUS`), also called flow mode. One stream (`/flow/...`) in which the server joins the items and does the crossfades. The stream itself pulls the next queue item.

The streams controller reads the method at every play start, in `resolve_stream_url` and `get_stream`: `PlayerProtocol.flow_mode` holds for the continuous stream. A protocol declares the methods it offers (`playback_methods`) and the one it plays when the user picked none (`default_playback_method`). Crossfade and the audio overlay do not change the method: the queue refuses to switch them on for a player whose method cannot play them. Radio and live audio sources never use flow mode.

[How a speaker gets its audio](/architecture/stream-delivery/) explains the methods, the playback quality and whether a stream goes out as a file, an HLS stream or a stream without a length.

## Where ffmpeg runs

All ffmpeg processes go through `music_assistant/helpers/ffmpeg.py` (`FFMpeg`, `get_ffmpeg_stream`). It runs to decode a source to PCM, to apply the per-item filters, to mix smart fades and crossfades, and for the final encode of every HTTP stream. Some player providers, such as AirPlay and Sendspin, run their own ffmpeg for the player's DSP.

## Guards that must stay

> [!WARNING]
> The output pacing (`PacingProfile` and `output_pacing_args` in `controllers/streams/constants.py`) and the stream limits of a music provider (`max_concurrent_streams`, `acquire_stream_slot` in `models/music_provider.py`) exist because of the [usage policy](https://github.com/music-assistant/.github/blob/main/USAGE_POLICY.md). Music Assistant serves audio for listening, not for collecting. Do not remove or loosen them to fix slow buffering. The server's [AGENTS.md](https://github.com/music-assistant/server/blob/dev/AGENTS.md) lists these guards.

## Read deeper

- [player_queues README](https://github.com/music-assistant/server/blob/dev/music_assistant/controllers/player_queues/README.md): the queue model, look-ahead buffering, stream slots, radio and smart shuffle.
- [streams README](https://github.com/music-assistant/server/blob/dev/music_assistant/controllers/streams/README.md): the stream server, `AudioBuffer`, source selection, the pipeline, smart fades and stream types.
- [players README](https://github.com/music-assistant/server/blob/dev/music_assistant/controllers/players/README.md): output protocol selection.
- [Players](/architecture/players/) and [Library, sync and metadata](/architecture/library/)
