import wasmUrl from "onnxruntime-web/ort-wasm-simd-threaded.wasm?url";
import { env, InferenceSession, Tensor } from "onnxruntime-web/wasm";

import {
  CHUNK_FRAMES,
  chunkOf,
  chunkStarts,
  logMel,
  MEL_BANDS,
  melFrameCount,
  stitchChunk,
} from "../core";

import modelUrl from "./beat.onnx?url";
import { type Activations } from "./protocol";

export async function beatActivations(
  samples: Float32Array,
  onProgress: (fraction: number) => void,
): Promise<Activations> {
  env.wasm.numThreads = 1;
  env.wasm.wasmPaths = { wasm: new URL(wasmUrl, self.location.origin).href };
  const session = await InferenceSession.create(new URL(modelUrl, self.location.origin).href, {
    executionProviders: ["wasm"],
  });
  const spectrum = logMel(samples);
  const frames = melFrameCount(samples.length);
  const beat = new Float32Array(frames);
  const downbeat = new Float32Array(frames);
  const starts = chunkStarts(frames);
  for (const [i, start] of starts.entries()) {
    const chunk = chunkOf(spectrum, start, MEL_BANDS);
    const output = await session.run({
      spect: new Tensor("float32", chunk, [1, CHUNK_FRAMES, MEL_BANDS]),
    });
    stitchChunk(beat, output.beat?.data as Float32Array, start);
    stitchChunk(downbeat, output.downbeat?.data as Float32Array, start);
    onProgress((i + 1) / starts.length);
  }
  await session.release();
  return { beat, downbeat };
}
