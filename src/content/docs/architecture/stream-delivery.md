---
title: How a speaker gets its audio
description: The playback method, the playback quality and the delivery that decide what a speaker that fetches a URL gets, why FLAC is never a file, and what a player provider declares.
sidebar:
  order: 6
---

This page explains the ways the server hands audio to a speaker that fetches a URL, and why one player gets a WAV file where another gets an HLS stream. Read it when you write or debug a player provider, or when you work on the streams controller.

## Three choices

Three separate choices decide what such a speaker gets. Two are settings the user sees on the player. The third follows from the player and the item.

| Choice | What it decides | Who decides | In the code |
| --- | --- | --- | --- |
| Playback method | How a queue is played: "Track by track, started by Music Assistant", "Track by track, queued on the player" or "Continuous stream" | The user, from the methods the protocol offers | `PlaybackMethod`, `PlayerProtocol.playback_methods`, `playback_method` |
| Playback quality | The codec: "Lossless, uncompressed", "Lossless, compressed" or "High quality, compressed" (by default WAV, FLAC and MP3) | The user, from the levels the protocol offers | `PlaybackQuality`, `PlayerProtocol.playback_quality_codecs`, `output_codec_for` |
| Delivery | How one stream is handed over: a stream without a length, a file, or an HLS stream | Not a setting: it follows from what the protocol declares and what the item allows | `Delivery`, `PlayerProtocol.deliveries_for`, `StreamsController.item_delivery` |

- **Playback method.** Track by track gives each queue item its own stream. The continuous stream is one stream for the whole queue (flow mode). [From play to sound](/architecture/playback/#single-item-or-flow-mode) describes the three methods.
- **Playback quality.** A protocol gets its levels from the codecs it plays: each codec belongs to one level (`PlaybackQuality.from_codec`), and a level without a codec is listed as unavailable. Radio stations and live sources have their own settings, "Playback quality for radio" and "Playback quality for live sources". A podcast episode and an audiobook follow their source: one that is known to be lossy goes out in the compressed level.
- **Delivery.** Only an item stream of a track, a podcast episode or an audiobook can be a file or an HLS stream with its length. The flow stream, a radio station and a live source are streams without a length. A user can only [try other playback quirks](#try-other-quirks-on-a-device) for a while.

A provider that takes PCM, such as AirPlay or Sendspin, gets its audio from `mass.streams.get_stream` and sends it over its own transport. Delivery does not apply to it.

```mermaid
flowchart LR
  PM["playback_method"] -->|"CONTINUOUS"| FLOW["flow stream<br/>/flow/..."]
  PM -->|"TRACK_BY_TRACK<br/>PLAYER_QUEUE"| ITEM["item stream<br/>/single/..."]
  OC["output_codec_for<br/>playback quality"] --> FLOW
  OC --> ITEM
  ITEM --> DEL["item_delivery<br/>deliveries_for(codec)"]
  DEL -->|"Delivery.FILE"| FILE["WAV or MP3 file<br/>Content-Length, Range"]
  DEL -->|"Delivery.HLS"| HLS["FLAC as HLS<br/>length in the playlist"]
  DEL -->|"Delivery.STREAM"| STREAM["stream without a length"]
  FLOW --> STREAM
```

### How to read this

- The playback method picks the URL: one flow stream for the queue, or one item stream per queue item.
- `output_codec_for` picks the codec from the playback quality, or from the radio, live source or source rules above. The codec is part of the URL.
- For an item stream, `item_delivery` takes the first way the player takes that codec in (`deliveries_for`) that the item allows. When none fits, the item goes out as a stream without a length.
- The flow stream is never a file or an HLS stream with its length. For a player that takes its codec only as HLS, a stream without a length goes out as a live HLS stream.

## Why the length matters

A player that is built around files wants the length of a track up front. It pauses, resumes and seeks by asking for a part of the file. The server answers such a file with a `Content-Length` and `Accept-Ranges: bytes`, and a `Range` request with a `206` and that part.

A stream without a length is one response, with no parts to ask for. The device cannot seek in it by itself, so a seek from Music Assistant starts a new playback at the position. Some devices ask for the whole item again after a pause. Some players stop or loop the audio when a stream has no length at all. Their protocol declares `PlaybackQuirk.REQUIRES_CONTENT_LENGTH`: every stream whose length is not known then declares a length it never reaches. When its audio ends, the server keeps it open until the player has played out what it received, and then closes it. A file and an announcement are sent with their real length.

## Why WAV and MP3 can be a file and FLAC cannot

A file states its size in the first answer, before its audio is encoded. So a file needs a codec whose size follows from the duration alone (`FILE_CODECS` in `controllers/streams/file_stream.py`):

- **WAV** is a fixed header followed by uncompressed PCM. Its size is the number of samples times the bytes per sample. Its header counts that size in 32 bits, so a very long item does not fit and stays a stream.
- **MP3, as the server makes it,** is a row of frames at one constant bit rate, without a tag, without a Xing header and without the bit reservoir. Every frame has a known size and holds only its own audio. So the size follows from the number of frames, and any part can be encoded on its own and gives the same bytes as the whole file.
- **FLAC** compresses each frame as far as its audio allows. Its size is only known once the audio is encoded.

The file is virtual: each request for a part gets an encode of its own, read from the audio buffer of the item. Nothing is written to disk.

FLAC gets one of two things instead:

- **A stream without a length.** This is what every player gets in FLAC unless it declares otherwise.
- **An HLS stream**, for a player whose playable formats name `Delivery.HLS` for FLAC (`HLS_CODECS` in `controllers/streams/hls_stream.py`). The item goes out as a playlist of segments of FLAC in fragmented MP4. The playlist declares the length, and the player pauses, resumes and seeks by asking for a segment. The size of a segment does not have to be known before it is encoded. The [Sonos](https://github.com/music-assistant/server/blob/dev/music_assistant/providers/sonos/player.py) provider declares it in `playable_formats`, and so does the [Google Cast](https://github.com/music-assistant/server/blob/dev/music_assistant/providers/chromecast/player.py) provider for certain devices made by Google or Samsung. Dolby Digital Plus, for 5.1 on a player that takes it, goes out as HLS too (Music Assistant 2.12 or newer).

The ways a format names are the only ways that player gets the codec. A player that takes FLAC only as HLS gets every stream without a length in FLAC as a live HLS stream: the flow stream, a radio station, a live source, and an item that cannot declare its length. The flow stream and such an item then wait for the player, which resumes a pause by itself (`StreamsController.pauses_in_place`); for a radio station or a live source a pause is a stop. Where a stream can only go out without a length, such as the stream of a universal group, a player that does not take its codec that way gets its uncompressed level instead (`PlayerProtocol.deliverable_codec`).

## When an item is not a file

A track, a podcast episode or an audiobook stays a stream without a length, even on a player that fetches files, when its length cannot be declared up front. The main cases:

- Its duration is not known.
- It plays at another playback speed.
- Its source cannot seek, or it declares a tail overlap. A fade-in does not count: an item that goes out as a file or an HLS stream plays without one.
- It is a podcast episode whose source has not told how long its audio is.
- As WAV it would pass the size a WAV header can count.

The same holds for HLS, apart from the codec. The answer to the first request for the audio of an item stands for the rest of the playback session of its queue. [A Track as a File](https://github.com/music-assistant/server/blob/dev/music_assistant/controllers/streams/README.md#a-track-as-a-file) in the streams README has the full list, including the cases for crossfade and repeat.

## What a player provider declares

These properties of [`PlayerProtocol`](https://github.com/music-assistant/server/blob/dev/music_assistant/models/player_protocol.py) decide the choices above. Their docstrings are the reference.

| Property | Set it when |
| --- | --- |
| `playable_formats` | The device plays other codecs, sample rates or bit depths than the default: WAV, FLAC and MP3 in what the sample rates setting offers. The codecs give the player its playback quality levels. Add `deliveries` to a format only when the device takes that codec in specific ways; the ways you name are the only ones it gets. Add `channels` to a format (Music Assistant 2.12 or newer) when the device also plays 5.1 (`6`) or 7.1 (`8`) in it. |
| `default_playback_quirks` | The device wants its audio delivered in a particular way. Return each `PlaybackQuirk` it has, see below. |
| `default_icy_metadata` | The device has no use for track info inside an endless stream: return `None`. Without it the user gets a setting for it, which is off by default. Needs Music Assistant 2.12 or newer. |
| `can_seek_in_file` | The device can seek by itself in the file or HLS stream it plays. Return what the device reports about the item it plays now. A seek from Music Assistant then goes to the protocol's `seek`. |
| `playback_methods` | The device cannot play a method. Leave out track by track for a device that gets the queue pushed to it as one stream, or that cannot report the end of an item. The player queue method needs `PlayerFeature.ENQUEUE`. |
| `default_playback_method` | Another method than the default works better on the device. The default is the player queue when it is offered, else the continuous stream. |

These are the playback quirks:

| `PlaybackQuirk` | Declare it when |
| --- | --- |
| `FETCHES_FILES` | The device is built around files: it pauses, resumes and seeks by asking for a part of a track. It then gets tracks, podcast episodes and audiobooks in WAV or MP3 as files. A codec whose format names its `deliveries` goes by those instead. |
| `REQUIRES_COMPLETE_FILES` | The device takes the answer to a request past the end of a file as an error instead of as the end of the track. A file that ends a little short is then filled with silence to its declared length. |
| `REQUIRES_CONTENT_LENGTH` | The device stops or loops the audio of a stream without a length. |
| `REQUIRES_ZERO_WAV_DATA_SIZE` | The device stops partway through a long WAV stream whose length is not known. The header of such a stream then holds a data size of zero instead of `0xFFFFFFFF`. |
| `REQUIRES_CONTENT_RANGE` | The device asks for a radio station or a live source as a part of a file, with a `Range` request that names both ends, and plays only a few seconds when it gets a stream without a length. Such a request is then answered as that part of a file with a declared size. |
| `KEEPS_OLD_NEXT_TRACK` | The device is a DLNA renderer that keeps the next track it was handed when it gets something new to play, and goes on into that old track afterwards. It then gets an empty next track before every start. UPnP has no action to clear a next track, and some renderers play nothing after an empty one, so declare it only for a device that needs it. Only the DLNA provider reads this quirk. |

Playback quirks need Music Assistant 2.12 or newer, so a version of a community provider that declares them sets [`min_server_version`](/providers/manifest/) to `2.12`. On 2.11 a protocol overrides the properties `fetches_files`, `requires_complete_files`, `requires_content_length` and `requires_zero_wav_data_size` instead; 2.12 still reads those, with a warning in the log.

A provider that serves a stream itself reads the quirks from `playback_quirks`, which also holds the ones a user tries.

[`_demo_player_provider/player.py`](https://github.com/music-assistant/server/blob/dev/music_assistant/providers/_demo_player_provider/player.py) shows `playable_formats` and `playback_methods` with comments. The Bluesound and Cast providers declare playback quirks.

> [!TIP]
> Declare only what you saw the device need on a real device. Each trait changes what every user of that kind of player gets, and a trait set to be safe can make playback worse.

### Try other quirks on a device

On Music Assistant 2.12 or newer, you can find out which quirks a device needs without a change in the code, also on a device that only a user has. In the troubleshooter of the player, pick "My problem is not listed, or nothing helped" and then "Try other delivery options". It lists the playback quirks that make a difference for the player, with the ones it uses now already selected. Each option shows the value of its quirk, such as `fetches_files`, so you can tell a user exactly which one to change.

- What the player plays starts again with the new choice.
- Nothing is saved. The choice counts until the user picks "Stop trying" in the same place, or until the server restarts.
- The problem report of the troubleshooter names the quirks that were switched on or off.
- A player that is synced to another player gets the stream its leader fetches, so the troubleshooter points to that leader.
- The options are there for a player that fetches a URL, not for one that gets its audio over a transport of its own (`uses_http_streaming`) or for a group player of the server.

When a quirk helps, declare it in `default_playback_quirks` for that model.

## Pacing

> [!WARNING]
> A file and an HLS stream are paced by an allowance: after a head start, a player gets audio it was not sent before only a little faster than it plays, however it asks for the parts. An HLS stream holds each request for a segment until the allowance has room for it and the segment starts within 30 seconds of where the player is estimated to play. This pacing exists because of the usage policy: see [Guards that must stay](/architecture/playback/#guards-that-must-stay).

## Read deeper

- Streams README: [Stream Entry Points](https://github.com/music-assistant/server/blob/dev/music_assistant/controllers/streams/README.md#stream-entry-points), [The Length of a Stream](https://github.com/music-assistant/server/blob/dev/music_assistant/controllers/streams/README.md#the-length-of-a-stream), [Players by Trait](https://github.com/music-assistant/server/blob/dev/music_assistant/controllers/streams/README.md#players-by-trait), [A Track as a File](https://github.com/music-assistant/server/blob/dev/music_assistant/controllers/streams/README.md#a-track-as-a-file), [A Track as HLS](https://github.com/music-assistant/server/blob/dev/music_assistant/controllers/streams/README.md#a-track-as-hls) and [A Stream without a Length as HLS](https://github.com/music-assistant/server/blob/dev/music_assistant/controllers/streams/README.md#a-stream-without-a-length-as-hls).
- Player queues README: [Player-to-Queue State Reconciliation](https://github.com/music-assistant/server/blob/dev/music_assistant/controllers/player_queues/README.md#player-to-queue-state-reconciliation), for what the queue does at the end of an item with each playback method.
- [From play to sound](/architecture/playback/) and [Build a player provider](/providers/player-provider/).
