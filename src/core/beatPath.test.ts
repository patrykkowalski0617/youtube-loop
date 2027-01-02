import { expect, it } from "vitest";

import { beatFrames } from "./beatPath";

const QUIET = 0.02;
const PERIOD = 30;

const beatsAt = (frames: number[]): Float32Array => {
  const activation = new Float32Array(600).fill(QUIET);
  for (const frame of frames) activation[frame] = 0.9;
  return activation;
};
const every = (period: number): number[] =>
  Array.from({ length: Math.floor(600 / period) }, (_, i) => Math.round((i + 0.5) * period));

it("goes through every beat heard, even when the likely period is a little off", () => {
  const frames = every(PERIOD);
  expect(beatFrames(beatsAt(frames), PERIOD)).toEqual(frames);
  expect(beatFrames(beatsAt(frames), PERIOD - 3)).toEqual(frames);
});

it("keeps the pace over a beat that is not heard", () => {
  const frames = every(PERIOD);
  const missing = frames[8];
  const heard = frames.filter((frame) => frame !== missing);
  expect(beatFrames(beatsAt(heard), PERIOD)).toEqual(frames);
});
