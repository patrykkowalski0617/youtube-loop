import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { NOTE_WIDTH, PITCH_HOP } from "../core";
import { bursts, samplesIn } from "../testing/signals";

import { type BeatNews } from "./beatProtocol";
import dictionary from "./chordDictionary.json";
import { heardSong } from "./chordModel";
import { type ChordWork, type ChordWorkResult, HEAD_WIDTHS } from "./chordProtocol";

const SECONDS = 16;
const FRAMES_PER_SECOND = 50;
const BEAT_FRAMES = 25;
const FIRST_BEAT = 10;
const LIKELY = 0.9;
const UNLIKELY = 0.01;
const G_MAJOR = dictionary.heads[dictionary.labels.indexOf("G:maj")] ?? [];

const script = { beats: true, failure: null as string | null };
const workers: FakeWorker[] = [];

class FakeWorker {
  onmessage: ((event: { data: BeatNews | ChordWorkResult }) => void) | null = null;
  onerror: unknown = null;
  terminated = false;
  readonly url: URL;
  constructor(url: URL) {
    this.url = url;
    workers.push(this);
  }
  postMessage(work: Float32Array | ChordWork): void {
    const isBeat = this.url.href.includes("beatWorker");
    const answers = isBeat ? this.beats() : [this.chords(work as ChordWork)];
    void Promise.resolve().then(() => {
      for (const data of answers) this.onmessage?.({ data });
    });
  }
  terminate(): void {
    this.terminated = true;
  }
  private beats(): BeatNews[] {
    const beat = new Float32Array(script.beats ? SECONDS * FRAMES_PER_SECOND : 10).fill(0.02);
    const downbeat = beat.slice();
    for (let i = FIRST_BEAT; script.beats && i < beat.length; i += BEAT_FRAMES) {
      beat[i] = LIKELY;
      if (i % (4 * BEAT_FRAMES) === FIRST_BEAT) downbeat[i] = LIKELY;
    }
    return [{ fraction: 1 }, { activations: { beat, downbeat } }];
  }
  private chords({ samples }: ChordWork): ChordWorkResult {
    if (script.failure) return { failure: script.failure };
    const frames = Math.floor(samples.length / PITCH_HOP) + 1;
    const heads = HEAD_WIDTHS.map((width, head) =>
      Float32Array.from({ length: width * frames }, (_, i) =>
        i % width === G_MAJOR[head] ? LIKELY : UNLIKELY,
      ),
    );
    const notes = Float32Array.from({ length: NOTE_WIDTH * frames }, (_, i) =>
      [7, 11, 2].includes(i % NOTE_WIDTH) ? 1 : 0,
    );
    return { heads, notes };
  }
}

const SAMPLES = bursts([0, 4, 8, 12], SECONDS);

beforeEach(() => {
  workers.length = 0;
  script.beats = true;
  script.failure = null;
  vi.stubGlobal("Worker", FakeWorker);
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("heardSong", () => {
  it("puts beats, chords and their notes together", async () => {
    const fractions: number[] = [];
    const { grid, chords } = await heardSong(SAMPLES, (fraction) => fractions.push(fraction));
    expect(grid?.downbeats.slice(0, 3)).toEqual([0.2, 2.2, 4.2]);
    expect(grid?.heard?.likely).toHaveLength(2 * (grid?.downbeats.length ?? 0));
    expect(chords.map(({ chord }) => chord)).toEqual([
      { root: 7, family: "major", seventh: "none" },
    ]);
    expect(chords[0]?.notes).toEqual([0, 0, 100, 0, 0, 0, 0, 100, 0, 0, 0, 100]);
    expect(fractions).toEqual([...fractions].sort((a, b) => a - b));
    expect(workers.every(({ terminated }) => terminated)).toBe(true);
  });

  it("still hears chords in a song without beats", async () => {
    script.beats = false;
    const { grid, chords } = await heardSong(SAMPLES, vi.fn());
    expect(grid).toBeNull();
    expect(chords).toHaveLength(1);
    expect(chords[0]?.end).toBe(samplesIn(SECONDS) / samplesIn(1));
  });

  it("fails as a whole when a model fails, and leaves no worker behind", async () => {
    script.failure = "no model";
    await expect(heardSong(SAMPLES, vi.fn())).rejects.toThrow("no model");
    await vi.waitFor(() => {
      expect(workers.every(({ terminated }) => terminated)).toBe(true);
    });
  });
});
