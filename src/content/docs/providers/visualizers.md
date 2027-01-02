---
title: Visualizers
description: Let a page, lights or an app of your own move with the music, with the data the server makes from what a player plays.
sidebar:
  order: 9
---

From Music Assistant 2.12 on, the server makes data for visualizers from what a player plays: the waveform, a spectrum, the loudness, peaks, beats, the colors of the artwork, and how the whole track goes. It works for every player, whatever it plays over, and it only runs while someone watches.

Use it instead of reading the audio yourself. A visualizer is then only the part that draws, and everything that watches the same player shares one calculation.

A version of a community provider that uses it sets [`min_server_version`](/providers/manifest/) to `2.12`, so an older server keeps the version it has.

| Data | What it is | How often |
|---|---|---|
| `waveform` | The sound as windows of 1024 mono samples of 8 bits, one after the other without a gap | About 43 times a second at 44.1 kHz |
| `spectrum` | The level of 64 bands from 40 Hz to 16 kHz, spaced the way we hear pitch (mel scale) | 30 times a second |
| `loudness` | The level as we hear it (K-weighted) | 30 times a second |
| `peak` | The start of a drum hit or a note, with its strength | When there is one |
| `beat` | A beat, and whether it is the first of the bar | When there is one |
| `color` | The palette of the artwork: `background_dark`, `background_light`, `primary`, `accent`, `on_dark` and `on_light` | When it changes |
| `track` | The whole track at once, to see a drop or the start of the singing coming: its length, tempo and key, and how the energy, the bass and the vocals go over it | At the start of a track, when its timing changes, such as after a seek, and when the server knows more |

Beats need the Smart Fades provider, and so does everything in `track` except the length and the position. It analyzes a track while it plays for the first time, once it has all of its audio:

- For most sources that takes some seconds, and longer for a long track on a server with little memory.
- Some sources, such as YouTube Music, hand out their audio at playing speed. There you get these from the second play on.
- Some items never get them: a track in which it finds no beat, one longer than half an hour, an audiobook and a podcast.

Radio stations work too, without beats. Their `track` comes as well, but nothing in it is known. Audio that does not go through the playback buffer of the server gives no data: Spotify Connect, the AirPlay Receiver, a line-in and Dolby Atmos.

The server makes the data shortly before it is heard, so it can take a few seconds before the first of it arrives.

Quiet and loud tracks come at about the same level, whatever the volume of the player is, so there is no need to scale the data yourself. Until the server has measured how loud a track is, it goes by an estimate. Without an estimate the track comes at its own level. When the server learns more while the track plays, the level moves there slowly.

## On a page of your provider

A [page](/providers/pages/) asks the app for the data with `musicAssistant.watchVisualizer()`. The page needs no WebSocket and no code in the provider: the app opens the connection and calls your function with each frame at the moment it is heard. You draw what you get.

```html
<canvas id="bars" width="640" height="200"></canvas>
<script>
  const canvas = document.getElementById("bars");
  const context = canvas.getContext("2d");

  function draw(levels) {
    const width = canvas.width / levels.length;
    context.clearRect(0, 0, canvas.width, canvas.height);
    context.fillStyle = getComputedStyle(document.documentElement).getPropertyValue("--ma-primary");
    levels.forEach((level, band) => {
      const height = level * canvas.height;
      context.fillRect(band * width, canvas.height - height, width - 1, height);
    });
  }

  if (window.musicAssistant?.watchVisualizer) {
    musicAssistant.watchVisualizer({ types: ["spectrum"] }, (frame) => {
      if (frame.type === "spectrum") draw(frame.levels);
      if (frame.type === "stopped") draw([]);
    });
  }
</script>
```

- Check that the function exists, as in the example: the mobile app does not have it yet.
- `types` are the kinds of data you want. Ask only for what you draw. The default is `["waveform", "beat", "color"]`.
- `player` is a player id. Leave it out to follow the player that is selected in the app. The `player` frame tells which one that is, so you can show its track as well.
- The call returns a function that stops the data. A page has one watch: a second call takes the place of the first. It also ends when the user leaves the page.

| Frame | Fields |
|---|---|
| `player` | `player`, the id of the player the next frames belong to, or `null` when there is none. Comes first, and again when the user selects another player |
| `waveform` | `samples`, a `Uint8Array` of 1024 samples in which 128 is silence, and `sampleRate` in Hz |
| `spectrum` | `levels`, a `Float32Array` of 64 levels from low to high, from 0 (-60 dB or less) to 1 (0 dB) |
| `loudness` | `level`, on the same scale |
| `peak` | `strength`, from 0 to 1. One hit can give a few in a row, each weaker than the one before |
| `beat` | `downbeat`, `true` for the first beat of a bar |
| `color` | `colors`, each field with `[red, green, blue]` or `null` |
| `track` | `position`, how many seconds into the track the player is now, and `duration`, its length in seconds. For a podcast or an audiobook at another speed both are in seconds of listening. `bpm`, `beatsPerBar`, `key` such as `"F#"`, and `mode`: `"major"` or `"minor"`. `energy`, `bass` and `vocals`, each a `Float32Array` over the whole track: see [Look ahead](#look-ahead). What is not known is `null` |
| `stopped` | None. Nothing plays any more: clear what you drew |

In the page's own window `window.musicAssistant` is missing, so tell the user there to open the page from the menu of the app. Or serve the data yourself, with a WebSocket from `handle_page_request()` that passes on what the provider gets (below).

### Look ahead

The other frames tell what you hear now. With the `track` you know what comes, so you can build up to it. Its curves cover the whole track in steps of equal length, with a value from 0 to 1 for each:

- `energy` is how loud the music is, and 1 is the loudest part of this track.
- `bass` is how loud the part below 120 Hz is, on the same scale. It falls away in a break and comes back with the drop.
- `vocals` is how likely it is that someone sings.

```js
let track;

musicAssistant.watchVisualizer({ types: ["track", "beat"] }, (frame) => {
  if (frame.type === "track") {
    track = { ...frame, startedAt: performance.now() / 1000 - frame.position };
  }
  if (frame.type === "stopped") track = undefined;
});

// The bass a number of seconds from now, or undefined when it is not known.
function bassIn(seconds) {
  if (!track?.bass) return undefined;
  const position = performance.now() / 1000 - track.startedAt + seconds;
  return track.bass[Math.floor((position / track.duration) * track.bass.length)];
}
```

Each `track` takes the place of the one before. The first one of a track that is not analyzed yet has the length and the position only, and another one follows when the analysis is there. So draw without the curves as well.

## In your provider

Code in the server, such as a provider that drives lights, subscribes to a player:

```python
from music_assistant.controllers.streams.visualizer import (
    VisualizerColors,
    VisualizerFrame,
    VisualizerReset,
    VisualizerTrack,
    VisualizerType,
)

self._unsubscribe = self.mass.streams.visualizer.subscribe(
    player_id, {VisualizerType.BEAT, VisualizerType.TRACK}, self._on_visualizer
)
```

Your function gets one of four things:

- `VisualizerFrame`, with the `type`, `timestamp_us` and `data`. Frames arrive about 5 seconds before they are heard, and the beats of a track all at once, so hold each one until its time: `timestamp_us` counts in microseconds on the clock of `time.monotonic()`. Frames of one type come in the order they are heard. `data` holds the bytes the [README](https://github.com/music-assistant/server/blob/dev/music_assistant/controllers/streams/visualizer/README.md) describes.
- `VisualizerReset`: the frames you still hold no longer apply, so drop them all. That happens at a new track, a seek or a pause, and also when the player turns out to be a bit earlier or later than it seemed. Frames that still count come again, with their new moments. `playing` is `False` when nothing plays any more.
- `VisualizerColors`, with the `palette` of the artwork.
- `VisualizerTrack`, with what is known of the whole track, to [look ahead](#look-ahead) with: `duration`, `bpm`, `beats_per_bar`, `key`, `mode`, `energy`, `bass` and `vocals`, which mean the same as on a page. `start_us` is the moment its start is heard, or would have been, in microseconds of `time.monotonic()` like `timestamp_us`. The curves are `bytes`, with a value from 0 to 255 for each step. What is not known is `None`. One comes after every reset while something plays, and another when more is known.

Call the function you got back in `unload()`. The server stops the calculation when the last one has left.

## In an app of your own

A client that signs in to the server itself opens the WebSocket `/visualizer`, on the address of the API. A server has it from `schema_version` 150 on. The [README of the visualizer source](https://github.com/music-assistant/server/blob/dev/music_assistant/controllers/streams/visualizer/README.md) describes the messages, how to sign in and how to keep time.
