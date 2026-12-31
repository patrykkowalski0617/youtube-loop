import { beatActivations } from "./beatModel";
import { decodeTrack } from "./decodeTrack";
import {
  ANALYZE_DONE,
  ANALYZE_FAILED,
  ANALYZE_PROGRESS,
  ANALYZE_READY,
  ANALYZE_REQUEST,
  type AnalyzeRequest,
  type AnalyzerMessage,
} from "./protocol";

const HOST_ORIGIN = "https://www.youtube.com";
const DECODE_SHARE = 0.15;

function reply(message: AnalyzerMessage, transfer: ArrayBufferLike[] = []): void {
  window.parent.postMessage(message, HOST_ORIGIN, transfer as ArrayBuffer[]);
}

async function analyze({ bytes, duration }: AnalyzeRequest): Promise<void> {
  const progress = (fraction: number): void => {
    reply({ type: ANALYZE_PROGRESS, fraction });
  };
  const samples = await decodeTrack(new Uint8Array(bytes), duration, (fraction) => {
    progress(fraction * DECODE_SHARE);
  });
  const result = await beatActivations(samples, (fraction) => {
    progress(DECODE_SHARE + fraction * (1 - DECODE_SHARE));
  });
  reply({ type: ANALYZE_DONE, ...result }, [result.beat.buffer, result.downbeat.buffer]);
}

window.addEventListener("message", (event) => {
  if (event.source !== window.parent || event.origin !== HOST_ORIGIN) return;
  const request = event.data as Partial<AnalyzeRequest> | null;
  if (request?.type !== ANALYZE_REQUEST || !request.bytes || !request.duration) return;
  analyze(request as AnalyzeRequest).catch((error: unknown) => {
    reply({ type: ANALYZE_FAILED, message: error instanceof Error ? error.message : "unknown" });
  });
});

reply({ type: ANALYZE_READY });
