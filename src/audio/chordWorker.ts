import wasmUrl from "onnxruntime-web/ort-wasm-simd-threaded.wasm?url";
import { env, InferenceSession, Tensor } from "onnxruntime-web/wasm";

import { constantQ, PITCH_BINS, pitchFrameCount, upperNotes } from "../core";

import { type ChordWork, type ChordWorkResult, HEAD_NAMES } from "./chordProtocol";
import modelUrl from "./chords.onnx?url";

env.wasm.numThreads = 1;
env.wasm.wasmPaths = { wasm: new URL(wasmUrl, self.location.origin).href };
const session = InferenceSession.create(new URL(modelUrl, self.location.origin).href, {
  executionProviders: ["wasm"],
});

async function heardIn({ samples, tuning }: ChordWork): Promise<ChordWorkResult> {
  const frames = pitchFrameCount(samples.length);
  const pitches = constantQ(samples, tuning);
  const notes = upperNotes(pitches);
  const output = await (
    await session
  ).run({ cqt: new Tensor("float32", pitches, [1, frames, PITCH_BINS]) });
  return { heads: HEAD_NAMES.map((name) => output[name]?.data as Float32Array), notes };
}

self.onmessage = ({ data }: MessageEvent<ChordWork>) => {
  heardIn(data).then(
    (result) => {
      self.postMessage(result);
    },
    (error: unknown) => {
      const result: ChordWorkResult = { failure: String(error) };
      self.postMessage(result);
    },
  );
};
