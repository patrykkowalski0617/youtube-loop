// @vitest-environment jsdom
import { beforeEach, describe, expect, it, vi } from "vitest";

import { CHUNK_FRAMES, MEL_BANDS, melFrameCount } from "../core";

import { beatActivations } from "./beatModel";

const session = vi.hoisted(() => ({ run: vi.fn(), release: vi.fn() }));
vi.mock("onnxruntime-web/wasm", async () => ({
  env: { wasm: {} },
  InferenceSession: { create: () => Promise.resolve(session) },
  Tensor: (await import("../testing/fakeTensor")).FakeTensor,
}));

describe("beatActivations", () => {
  beforeEach(() => {
    session.run.mockImplementation(() =>
      Promise.resolve({
        beat: { data: new Float32Array(CHUNK_FRAMES).fill(1) },
        downbeat: { data: new Float32Array(CHUNK_FRAMES).fill(2) },
      }),
    );
  });

  it("covers the whole song part by part and lets the model go", async () => {
    const samples = new Float32Array(22_050 * 35);
    const heard: number[] = [];
    const { beat, downbeat } = await beatActivations(samples, (fraction) => heard.push(fraction));
    expect(beat).toHaveLength(melFrameCount(samples.length));
    expect(beat.every((value) => value === 1)).toBe(true);
    expect(downbeat.every((value) => value === 2)).toBe(true);
    expect(heard).toEqual([0.5, 1]);
    expect(session.run.mock.calls[0]?.[0]).toMatchObject({
      spect: { dims: [1, CHUNK_FRAMES, MEL_BANDS] },
    });
    expect(session.release).toHaveBeenCalledOnce();
  });
});
