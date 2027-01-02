import {
  attacksOf,
  beatEvidence,
  chordChunks,
  type ChordOdds,
  chordsHeard,
  chordsOnBeats,
  classOfChord,
  heardRows,
  HEARING_VERSION,
  likelyChords,
  noteStrengths,
  PITCH_HOP,
  PITCH_SAMPLE_RATE,
  trackBeats,
  tuningOf,
  withMark,
} from "../core";

import { type BeatNews } from "./beatProtocol";
import dictionary from "./chordDictionary.json";
import { type ChordWork, type ChordWorkResult } from "./chordProtocol";
import { type HeardChunk, type HeardPart, joinedNotes, joinedOdds } from "./joinedParts";
import { type Activations, type HeardSong } from "./protocol";

const MAX_WORKERS = 3;
const BEATS_SHARE = 0.48;
const MODELS_SHARE = 0.9;
const ATTACKS_DONE = 0.97;
const LANE_AFTER_BEATS = MAX_WORKERS - 1;

function ask(worker: Worker, work: ChordWork): Promise<HeardPart> {
  return new Promise((resolve, reject) => {
    worker.onmessage = ({ data }: MessageEvent<ChordWorkResult>) => {
      if ("heads" in data) resolve(data);
      else reject(new Error(data.failure));
    };
    worker.onerror = (event) => {
      reject(new Error(event.message));
    };
    worker.postMessage(work, [work.samples.buffer]);
  });
}

function beatsOf(
  samples: Float32Array,
  onProgress: (fraction: number) => void,
): Promise<Activations> {
  const worker = new Worker(new URL("./beatWorker.ts", import.meta.url), { type: "module" });
  return new Promise<Activations>((resolve, reject) => {
    worker.onmessage = ({ data }: MessageEvent<BeatNews>) => {
      if ("fraction" in data) onProgress(data.fraction);
      else if ("activations" in data) resolve(data.activations);
      else reject(new Error(data.failure));
    };
    worker.onerror = (event) => {
      reject(new Error(event.message));
    };
    worker.postMessage(samples);
  }).finally(() => {
    worker.terminate();
  });
}

interface HeardSounds {
  odds: ChordOdds;
  notes: Float32Array;
}

async function heardSounds(
  samples: Float32Array,
  tuning: number,
  beatsDone: Promise<unknown>,
  onProgress: (fraction: number) => void,
): Promise<HeardSounds> {
  const frames = Math.floor(samples.length / PITCH_HOP);
  const chunks = chordChunks(frames);
  const waiting = [...chunks];
  const parts: HeardChunk[] = [];
  const count = Math.min(
    MAX_WORKERS,
    chunks.length,
    Math.max(1, navigator.hardwareConcurrency - 1),
  );
  const workers = Array.from(
    { length: count },
    () => new Worker(new URL("./chordWorker.ts", import.meta.url), { type: "module" }),
  );
  try {
    await Promise.all(
      workers.map(async (worker, lane) => {
        if (lane === LANE_AFTER_BEATS % count) await beatsDone;
        for (let chunk = waiting.shift(); chunk; chunk = waiting.shift()) {
          const part = samples.slice(chunk.from * PITCH_HOP, chunk.to * PITCH_HOP);
          parts.push({ chunk, ...(await ask(worker, { samples: part, tuning })) });
          onProgress(parts.length / chunks.length);
        }
      }),
    );
  } finally {
    for (const worker of workers) worker.terminate();
  }
  return { odds: joinedOdds(frames, parts), notes: joinedNotes(frames, parts) };
}

export async function heardSong(
  samples: Float32Array,
  onProgress: (fraction: number) => void,
): Promise<HeardSong> {
  let beatsPart = 0;
  let chordsPart = 0;
  const tell = (): void => {
    onProgress(MODELS_SHARE * (beatsPart * BEATS_SHARE + chordsPart * (1 - BEATS_SHARE)));
  };
  const beats = beatsOf(samples, (fraction) => {
    beatsPart = fraction;
    tell();
  });
  const tuning = tuningOf(samples, PITCH_SAMPLE_RATE);
  const [activations, { odds, notes }] = await Promise.all([
    beats,
    heardSounds(samples, tuning, beats, (fraction) => {
      chordsPart = fraction;
      tell();
    }),
  ]);
  const attacks = attacksOf(samples, PITCH_SAMPLE_RATE);
  onProgress(ATTACKS_DONE);
  const grid = trackBeats(activations.beat, activations.downbeat);
  const recognized = grid
    ? chordsOnBeats(grid, attacks, odds, dictionary)
    : chordsHeard(attacks, samples.length / PITCH_SAMPLE_RATE, odds, dictionary);
  const chords = recognized.map((heard) => ({ ...heard, notes: noteStrengths(notes, heard) }));
  if (!grid) return { activations, grid, chords };
  const rows = heardRows(samples, PITCH_SAMPLE_RATE, grid.downbeats, chords);
  const classes = new Set(chords.map(({ chord }) => classOfChord(chord)));
  const likely = likelyChords(grid, beatEvidence(grid.beats, odds, dictionary), classes);
  const mark = { version: HEARING_VERSION, ...rows, likely };
  return { activations, grid: withMark(grid, mark), chords };
}
