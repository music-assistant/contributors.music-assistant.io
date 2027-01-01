// The path of the audio on /architecture/playback/: the stages, the choices and the rules
// that pick a path for a scenario. Each rule names the file and symbol on the dev branch of
// the server that backs it. Text in `backticks` renders as code.

export type What = "track" | "radio" | "source";
export type Method = "track_by_track" | "player_queue" | "continuous";
export type Crossfade = "off" | "on";
export type Speaker = "file" | "hls" | "stream" | "pcm";

export interface Scenario {
  what: What;
  method: Method;
  crossfade: Crossfade;
  speaker: Speaker;
}

export interface ChoiceOption {
  value: string;
  label: string;
}

export interface Choice {
  key: keyof Scenario;
  legend: string;
  options: ChoiceOption[];
}

/** What travels on the hop after a stage. */
export type Bytes = "control" | "source" | "pcm" | "processed" | "encoded" | "protocol";

export type StageStatus = "runs" | "changed" | "skipped";

export interface StageView {
  id: string;
  title: string;
  code: string[];
  /** What the stage does. For a skipped or changed stage: why, for this scenario. */
  text: string;
  status: StageStatus;
  /** Whether the text is about this scenario, rather than what the stage always does. */
  specific: boolean;
  /** A side note that does not change the path. */
  note?: string;
  /** What the stage hands on; none for a skipped stage. */
  out?: Bytes;
  /** What travels on the hop after the stage: what the last stage that runs handed on. */
  hop?: Bytes;
}

/** A stage before the path knows whether its text is about the scenario. */
type Stage = Omit<StageView, "specific">;

export interface PathView {
  stages: StageView[];
  speaker: string;
  /** The path in words, for the chosen scenario. */
  summary: string[];
  /** What the server does instead of what was chosen, with the reason. */
  notes: string[];
}

export const choices: Choice[] = [
  {
    key: "what",
    legend: "What plays",
    options: [
      { value: "track", label: "A track" },
      { value: "radio", label: "A radio station" },
      { value: "source", label: "A live source on the player" },
    ],
  },
  {
    key: "method",
    legend: "Playback method",
    options: [
      { value: "track_by_track", label: "Track by track, started by Music Assistant" },
      { value: "player_queue", label: "Track by track, queued on the player" },
      { value: "continuous", label: "Continuous stream" },
    ],
  },
  {
    key: "crossfade",
    legend: "Crossfade",
    options: [
      { value: "off", label: "Off" },
      { value: "on", label: "On" },
    ],
  },
  {
    key: "speaker",
    legend: "Speaker",
    options: [
      { value: "file", label: "Fetches a file (WAV or MP3)" },
      { value: "hls", label: "Fetches HLS (FLAC)" },
      { value: "stream", label: "Fetches a plain stream" },
      { value: "pcm", label: "Provider takes PCM (AirPlay, Sendspin)" },
    ],
  },
];

export const defaultScenario: Scenario = {
  what: "track",
  method: "player_queue",
  crossfade: "off",
  speaker: "file",
};

export const statusLabels: Record<StageStatus, string> = {
  runs: "Runs",
  changed: "Changed",
  skipped: "Skipped",
};

export const bytesLabels: Record<Bytes, string> = {
  control: "queue item, no audio yet",
  source: "the source's own format",
  pcm: "raw PCM",
  processed: "processed PCM",
  encoded: "encoded for the speaker",
  protocol: "the provider's own protocol",
};

const speakers: Record<Speaker, string> = {
  file: "A speaker that fetches files, in WAV or MP3",
  hls: "A speaker that takes FLAC only as HLS, such as a Sonos S2 speaker",
  stream: "A speaker that fetches a plain stream",
  pcm: "A speaker behind a provider that takes PCM, such as AirPlay or Sendspin",
};

/**
 * Return the path the audio takes for a scenario.
 *
 * @param s The choices the reader made.
 */
export function resolvePath(s: Scenario): PathView {
  const track = s.what === "track";
  const radio = s.what === "radio";
  const live = s.what === "source";
  // controllers/streams/controller.py, resolve_stream_url and get_stream: a radio station or a
  // live source never plays in flow mode. A live source that plays on the player has no queue.
  const flow = track && s.method === "continuous";
  // player_queues/controller.py, set_crossfade with _can_crossfade: the queue refuses crossfade
  // when PlayerProtocol.mixes_item_boundaries is false, which it is for TRACK_BY_TRACK.
  const refused = track && s.crossfade === "on" && s.method === "track_by_track";
  // streams/controller.py _select_item_crossfade_mode and audio.py get_queue_flow_stream:
  // only a track is crossfaded.
  const crossfades = track && s.crossfade === "on" && !refused;
  const pcm = s.speaker === "pcm";
  // streams/delivery.py item_delivery: only the item stream of a track (FILE_MEDIA_TYPES) can
  // be a file or an HLS stream with its length. The flow stream never is. The track itself must
  // allow it too (_can_be_served_in_parts), which the texts say rather than model.
  const hasLength = track && !flow;

  const notes: string[] = [];
  if (refused) {
    notes.push(
      "Crossfade stays off. The queue refuses it for track by track, as the player gets no next item ahead of time (`set_crossfade`, `mixes_item_boundaries`).",
    );
  }
  if (radio && s.method === "continuous") {
    notes.push(
      "A radio station never plays in a flow stream. It is a stream of its own, and a flow stream ends before it.",
    );
  }
  if (radio && s.crossfade === "on") {
    notes.push("Crossfade does not apply: only tracks are crossfaded.");
  }
  if (live) {
    notes.push(
      "The playback method and crossfade do not apply: a live source plays outside the queue.",
    );
  }
  if (!hasLength && (s.speaker === "file" || s.speaker === "hls")) {
    const what = flow ? "The flow stream" : radio ? "A radio station" : "A live source";
    notes.push(
      s.speaker === "file"
        ? `No file: ${lowerFirst(what)} has no length to declare, so it goes out as a stream without a length (\`item_delivery\`).`
        : `No HLS stream with a length: ${lowerFirst(what)} has no length to declare. It goes out as a live HLS stream, as the speaker takes FLAC only as HLS.`,
    );
  }

  const stages: Stage[] = [
    queueStage(live),
    providerStage(live),
    decodeStage(live),
    bufferStage(radio, live),
    processingStage(live),
    queueStreamStage(s, radio, live, flow, crossfades),
    outputStage(s, live, flow, pcm, hasLength, crossfades),
  ];

  let carried: Bytes | undefined;
  for (const stage of stages) {
    carried = stage.out ?? carried;
    stage.hop = carried;
  }

  return {
    // the queue stream and the output are where the scenarios part, so their text always counts
    stages: stages.map((stage) => ({
      ...stage,
      specific: stage.status !== "runs" || stage.id === "stream" || stage.id === "output",
    })),
    speaker: speakers[s.speaker],
    summary: summarize(s, radio, live, flow, crossfades, pcm, hasLength),
    notes,
  };
}

/**
 * Split a text into plain and code parts, on backticks.
 *
 * @param text The text to split.
 */
export function segments(text: string): { code: boolean; text: string }[] {
  return text
    .split("`")
    .map((part, index) => ({ code: index % 2 === 1, text: part }))
    .filter((part) => part.text !== "");
}

// player_queues/controller.py play_media; players/audio_sources.py select_source: a live
// source plays on the player independently of its queue (players README, Audio sources).
function queueStage(live: boolean): Stage {
  const stage = {
    id: "queue",
    title: "Queue",
    code: ["player_queues/play_media", "QueueItem"],
  };
  if (live) {
    return {
      ...stage,
      code: ["select_source"],
      status: "skipped",
      text: "A live source, such as Spotify Connect, plays on the player outside its queue. The player controller starts it.",
    };
  }
  return {
    ...stage,
    status: "runs",
    text: "Resolves what you play into queue items. It loads the first one before the player starts.",
    out: "control",
  };
}

// streams/audio.py get_stream_details and stream_sources.py rank_stream_sources;
// models/media_capabilities.py AudioSourceMixin for a live source.
function providerStage(live: boolean): Stage {
  const stage = { id: "provider", title: "Music provider", out: "source" as const };
  if (live) {
    return {
      ...stage,
      code: ["AudioSource"],
      status: "changed",
      text: "The provider that offers the source hands its audio over live, as it plays.",
    };
  }
  return {
    ...stage,
    code: ["get_stream_details", "StreamDetails"],
    status: "runs",
    text: "Tells where the audio comes from and in which format. A track with several copies gets them ranked and tried in order.",
  };
}

// streams/audio.py get_media_stream (acquire_stream_slot) and get_audio_source_stream: a live
// source passes its PCM on, with ffmpeg only when the format differs.
function decodeStage(live: boolean): Stage {
  const stage = { id: "decode", title: "Decode", out: "pcm" as const };
  if (live) {
    return {
      ...stage,
      code: ["get_audio_source_stream"],
      status: "changed",
      text: "The PCM of the source passes on as it comes. ffmpeg runs only to convert a format that does not match.",
    };
  }
  return {
    ...stage,
    code: ["get_media_stream", "acquire_stream_slot"],
    status: "runs",
    text: "ffmpeg decodes the source to raw PCM. The stream holds a slot of the provider, so the server never opens more streams than the service allows.",
  };
}

// streams/audio_buffer.py get_buffer: ROLLING without a duration or seek, else SEEKABLE;
// start_analysis hands the buffer to the analysis providers. streams/audio.py
// get_queue_item_stream: a live source bypasses the buffer.
function bufferStage(radio: boolean, live: boolean): Stage {
  const stage = { id: "buffer", title: "Audio buffer" };
  if (live) {
    return {
      ...stage,
      code: ["AudioBuffer"],
      status: "skipped",
      text: "A live source has no buffer, to stay close to real time.",
    };
  }
  if (radio) {
    return {
      ...stage,
      code: ["AudioBuffer", "BufferMode.ROLLING"],
      status: "changed",
      text: "A station has no end, so it gets a short rolling buffer that is read in order.",
      out: "pcm",
    };
  }
  return {
    ...stage,
    code: ["AudioBuffer", "BufferMode.SEEKABLE"],
    status: "runs",
    text: "Holds the unprocessed PCM, so a reconnect or a seek within it does not fetch the audio again.",
    note: "Analysis providers read the same buffer, for loudness and smart fades.",
    out: "pcm",
  };
}

// streams/audio.py get_queue_item_stream: filters apply when the buffer is read;
// get_audio_source_stream: no normalization, fades or speed shift for a live source.
function processingStage(live: boolean): Stage {
  const stage = { id: "processing", title: "Item processing", code: ["get_queue_item_stream"] };
  if (live) {
    return {
      ...stage,
      status: "skipped",
      text: "A live source gets no volume normalization, fades or change of speed.",
    };
  }
  return {
    ...stage,
    status: "runs",
    text: "Applies the filters of the item as it reads the buffer: volume normalization, a fade-in, playback speed.",
    out: "processed",
  };
}

// constants.py PlaybackMethod; player_queues/stream_feeder.py enqueue_next_media for
// PLAYER_QUEUE; streams/audio.py get_queue_flow_stream (SmartFadesMixer) and
// get_queue_item_stream_with_smartfade; models/player_protocol.py mixes_item_boundaries.
function queueStreamStage(
  s: Scenario,
  radio: boolean,
  live: boolean,
  flow: boolean,
  crossfades: boolean,
): Stage {
  const stage = { id: "stream", title: "Queue stream" };
  if (live) {
    return {
      ...stage,
      code: [],
      status: "skipped",
      text: "A live source is one stream of its own, outside the queue.",
    };
  }
  if (radio) {
    return {
      ...stage,
      code: ["get_stream", "resolve_stream_url"],
      status: "changed",
      text: "The station plays as one stream of its own, whatever the playback method. It is never part of a flow stream.",
      out: "processed",
    };
  }
  if (flow) {
    return {
      ...stage,
      code: crossfades
        ? ["PlaybackMethod.CONTINUOUS", "get_queue_flow_stream", "SmartFadesMixer"]
        : ["PlaybackMethod.CONTINUOUS", "get_queue_flow_stream"],
      status: "changed",
      text: crossfades
        ? "One stream for the whole queue, also called flow mode. It pulls each next item itself and mixes the end of each track into the next."
        : "One stream for the whole queue, also called flow mode. It pulls each next item itself and plays every item in one format.",
      out: "processed",
    };
  }
  if (s.method === "player_queue") {
    if (crossfades) {
      return {
        ...stage,
        code: ["PlaybackMethod.PLAYER_QUEUE", "get_queue_item_stream_with_smartfade"],
        status: "changed",
        text: "One stream per queue item. Each ends with the first part of the mix into the next track, and the next stream starts with the rest. This needs a player that plays gapless.",
        out: "processed",
      };
    }
    return {
      ...stage,
      code: ["PlaybackMethod.PLAYER_QUEUE", "enqueue_next_media"],
      status: "runs",
      text: "One stream per queue item. While an item plays, the queue hands the player the next one, so it plays on by itself.",
      out: "processed",
    };
  }
  return {
    ...stage,
    code: ["PlaybackMethod.TRACK_BY_TRACK"],
    status: "runs",
    text: "One stream per queue item. When the player goes idle at the end of an item, the queue starts the next one.",
    out: "processed",
  };
}

// streams/controller.py resolve_stream_url; delivery.py item_delivery and streams_as_hls; the
// output step in _encode_item_stream for an item and _player_encode for the flow stream
// (get_player_output_plan, output_pacing_args); file_stream.py, hls_stream.py,
// live_hls_stream.py, mixed_track.py. A provider that takes PCM: get_stream, and
// get_player_output_plan in airplay/stream_session.py and sendspin/playback.py.
function outputStage(
  s: Scenario,
  live: boolean,
  flow: boolean,
  pcm: boolean,
  hasLength: boolean,
  crossfades: boolean,
): Stage {
  if (pcm) {
    return {
      id: "output",
      title: "Player provider",
      code: live
        ? ["open_audio_source_stream", "mass.streams.get_stream"]
        : ["mass.streams.get_stream", "get_player_output_plan"],
      status: "changed",
      text: "The provider takes the PCM without the output step of the stream server. It applies the player's DSP itself and sends the audio over its own protocol.",
      out: "protocol",
    };
  }
  return {
    id: "output",
    title: "Stream server",
    code: ["resolve_stream_url", "get_player_output_plan", "output_pacing_args"],
    status: "runs",
    text: live
      ? "The player gets a URL. When the speaker fetches it, a last ffmpeg step applies the player's DSP, encodes to the codec the speaker plays and paces the output. When the speaker takes the exact PCM of the source as WAV and no DSP runs, the PCM goes out behind a WAV header, without ffmpeg."
      : "The player gets a URL. When the speaker fetches it, a last ffmpeg step applies the player's DSP, encodes to the codec the speaker plays and paces the output.",
    note: deliveryText(s.speaker, live, flow, hasLength, crossfades),
    out: "encoded",
  };
}

// streams/delivery.py _can_be_served_in_parts: a known duration, normal speed, a source that
// can seek and no tail overlap; item_delivery drops the fade-in of an item it serves in parts.
const LENGTH_UNKNOWN =
  "A track whose length cannot be declared up front, such as one at another playback speed, gets a stream without a length instead.";

function deliveryText(
  speaker: Speaker,
  live: boolean,
  flow: boolean,
  hasLength: boolean,
  crossfades: boolean,
): string {
  const url = flow ? "/flow/..." : live ? "/source/..." : "/single/...";
  if (speaker === "file" && hasLength) {
    return crossfades
      ? `At \`${url}\`, as a WAV or MP3 file with its length (\`Delivery.FILE\`), cut from the track with its mixes (\`MixedTrack\`). ${LENGTH_UNKNOWN}`
      : `At \`${url}\`, as a WAV or MP3 file with its length (\`Delivery.FILE\`). ${LENGTH_UNKNOWN}`;
  }
  if (speaker === "hls") {
    return hasLength
      ? `At \`${url}/index.m3u8\`, as FLAC in an HLS stream with its length (\`Delivery.HLS\`, \`HlsStream\`). ${LENGTH_UNKNOWN}`
      : `At \`${url}/index.m3u8\`, as FLAC in a live HLS stream (\`LiveHlsStream\`).`;
  }
  return `At \`${url}\`, as a stream without a length (\`Delivery.STREAM\`).`;
}

function summarize(
  s: Scenario,
  radio: boolean,
  live: boolean,
  flow: boolean,
  crossfades: boolean,
  pcm: boolean,
  hasLength: boolean,
): string[] {
  const lines: string[] = [];
  const via = (url: string) => (pcm ? "through `mass.streams.get_stream`" : `at \`${url}\``);
  if (live) {
    lines.push(
      `The live source plays as one stream ${via("/source/...")}, without a buffer or item processing.`,
    );
  } else if (radio) {
    lines.push(
      `The station plays as one stream of its own ${via("/single/...")}, read from a rolling \`AudioBuffer\`.`,
    );
  } else if (flow) {
    lines.push(
      `The whole queue plays as one flow stream ${via("/flow/...")}, which reads the \`AudioBuffer\` of each item in turn.`,
    );
  } else {
    lines.push(
      `Each queue item plays as a stream of its own ${via("/single/...")}, read from its \`AudioBuffer\`.`,
    );
  }
  if (crossfades) {
    lines.push(
      flow
        ? "The flow stream mixes each track into the next."
        : "Each item stream carries its part of the mixes with its neighbors.",
    );
  }
  if (pcm) {
    lines.push(
      "The player provider applies the player's DSP and sends the audio over its own protocol.",
    );
  } else if (s.speaker === "file" && hasLength) {
    lines.push(
      "When the length of the track is known up front, the speaker gets a file with its length, so it can pause, resume and seek by asking for a part.",
    );
  } else if (s.speaker === "hls") {
    lines.push(
      hasLength
        ? "When the length of the track is known up front, the speaker gets an HLS stream that declares its length, and asks for a segment to pause, resume and seek."
        : "The speaker gets a live HLS stream: segments are listed as they are encoded.",
    );
  } else {
    lines.push(
      isTrack(s)
        ? "The speaker gets a stream without a length, so a seek starts a new playback."
        : "The speaker gets a stream without a length.",
    );
  }
  return lines;
}

function isTrack(s: Scenario): boolean {
  return s.what === "track";
}

function lowerFirst(text: string): string {
  return text.charAt(0).toLowerCase() + text.slice(1);
}
