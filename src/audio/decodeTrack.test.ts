import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { TEST_RATE } from "../testing/signals";
import { webmCluster, webmHead } from "../testing/streams";

import { decodeTrack } from "./decodeTrack";

const DURATION = 60;
const TICKS_PER_SECOND = 1000;
const BROKEN = 99;
const SEGMENT_SECONDS = 1;

const stream = (...segments: [second: number, sound: number][]): Uint8Array =>
  Uint8Array.from([
    ...webmHead(DURATION),
    ...segments.flatMap(([second, sound]) => webmCluster(second * TICKS_PER_SECOND, [sound])),
  ]);

class FakeContext {
  decodeAudioData(file: ArrayBuffer) {
    const level = new Uint8Array(file).at(-1) ?? 0;
    if (level === BROKEN) return Promise.reject(new Error("cannot decode"));
    const channels = [level, 0].map((value) =>
      new Float32Array(SEGMENT_SECONDS * TEST_RATE).fill(value),
    );
    return Promise.resolve({
      length: SEGMENT_SECONDS * TEST_RATE,
      numberOfChannels: channels.length,
      getChannelData: (channel: number) => channels[channel],
    });
  }
}

beforeEach(() => {
  vi.stubGlobal("OfflineAudioContext", FakeContext);
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("decodeTrack", () => {
  it("puts every segment at its time and mixes the channels", async () => {
    const onProgress = vi.fn();
    const samples = await decodeTrack(stream([0, 2], [3, 4]), DURATION, onProgress);
    expect(samples).toHaveLength(4 * TEST_RATE);
    expect([0.5, 2, 3.5].map((second) => samples[second * TEST_RATE])).toEqual([1, 0, 2]);
    expect(onProgress.mock.calls.flat()).toEqual([0, 0.5]);
  });

  it("leaves a gap where a segment cannot be decoded", async () => {
    const samples = await decodeTrack(stream([0, 2], [1, BROKEN], [2, 2]), DURATION, vi.fn());
    expect([0.5, 1.5, 2.5].map((second) => samples[second * TEST_RATE])).toEqual([1, 0, 1]);
  });

  it("refuses what it cannot read", async () => {
    await expect(decodeTrack(new Uint8Array(9), DURATION, vi.fn())).rejects.toThrow(
      "unreadable-audio",
    );
    await expect(decodeTrack(stream([0, BROKEN]), DURATION, vi.fn())).rejects.toThrow(
      "unreadable-audio",
    );
  });

  it("refuses a recording longer than half an hour", async () => {
    await expect(decodeTrack(stream([0, 1], [1801, 1]), DURATION, vi.fn())).rejects.toThrow(
      "too-long",
    );
  });
});
