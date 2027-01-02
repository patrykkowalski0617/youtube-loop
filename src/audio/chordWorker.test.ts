// @vitest-environment jsdom
import { beforeEach, describe, expect, it, vi } from "vitest";

import { PITCH_BINS, pitchFrameCount } from "../core";
import { flushAsync } from "../testing/flush";
import { tone } from "../testing/signals";

import { HEAD_NAMES } from "./chordProtocol";

const session = vi.hoisted(() => ({ run: vi.fn() }));
vi.mock("onnxruntime-web/wasm", async () => ({
  env: { wasm: {} },
  InferenceSession: { create: () => Promise.resolve(session) },
  Tensor: (await import("../testing/fakeTensor")).FakeTensor,
}));

const news = vi.spyOn(self, "postMessage").mockImplementation(() => undefined);
await import("./chordWorker");

const SAMPLES = tone(440, 0.2);
const ask = async (): Promise<unknown> => {
  self.onmessage?.(new MessageEvent("message", { data: { samples: SAMPLES, tuning: 0 } }) as never);
  await flushAsync();
  return news.mock.calls[0]?.[0];
};

describe("chord worker", () => {
  beforeEach(() => {
    news.mockClear();
  });

  it("gives the model the pitches and returns its heads in order, with the notes", async () => {
    const output = HEAD_NAMES.map((name, i) => [name, { data: new Float32Array([i]) }] as const);
    session.run.mockResolvedValue(Object.fromEntries(output.reverse()));
    const { heads, notes } = (await ask()) as { heads: Float32Array[]; notes: Float32Array };
    const frames = pitchFrameCount(SAMPLES.length);
    expect(session.run.mock.calls[0]?.[0]).toMatchObject({
      cqt: { dims: [1, frames, PITCH_BINS] },
    });
    expect(heads.map(([value]) => value)).toEqual([0, 1, 2, 3, 4, 5]);
    expect(notes.indexOf(Math.max(...notes)) % 12).toBe(9);
  });

  it("reports a failure", async () => {
    session.run.mockRejectedValue(new Error("no model"));
    expect(await ask()).toEqual({ failure: "Error: no model" });
  });
});
