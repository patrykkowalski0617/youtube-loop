import { extensionUrl } from "../extension";

import {
  ANALYZE_DONE,
  ANALYZE_PROGRESS,
  ANALYZE_PULSE,
  ANALYZE_READY,
  ANALYZE_REQUEST,
  ANALYZER_PATH,
  type AnalyzeRequest,
  type AnalyzerMessage,
  type HeardSong,
  TAP_REPLY,
  TAP_REQUEST,
  type TapReply,
  type TapRequest,
} from "./protocol";

const TAP_TIMEOUT_MS = 5000;
const ANALYZE_SILENCE_MS = 180_000;
const FRAME_ID = "ytloop-analyzer";

export function capturedAudio(): Promise<ArrayBuffer> {
  return new Promise((resolve, reject) => {
    const onReply = (event: MessageEvent): void => {
      const reply = event.data as Partial<TapReply> | null;
      if (event.source !== window || reply?.type !== TAP_REPLY || !reply.bytes) return;
      clearTimeout(timer);
      window.removeEventListener("message", onReply);
      if (reply.complete) resolve(reply.bytes);
      else reject(new Error("too-long"));
    };
    const timer = setTimeout(() => {
      window.removeEventListener("message", onReply);
      reject(new Error("tap-missing"));
    }, TAP_TIMEOUT_MS);
    window.addEventListener("message", onReply);
    const request: TapRequest = { type: TAP_REQUEST };
    window.postMessage(request, window.location.origin);
  });
}

export interface AnalysisWatch {
  signal: AbortSignal;
  onProgress: (fraction: number) => void;
  onPulse: (pulse: Uint8Array) => void;
}

export function analyzeAudio(
  bytes: ArrayBuffer,
  duration: number,
  { signal, onProgress, onPulse }: AnalysisWatch,
): Promise<HeardSong> {
  const url = extensionUrl(ANALYZER_PATH);
  const origin = new URL(url).origin;
  const frame = document.createElement("iframe");
  frame.id = FRAME_ID;
  frame.src = url;
  frame.tabIndex = -1;
  frame.ariaHidden = "true";
  return new Promise((resolve, reject) => {
    let timer: ReturnType<typeof setTimeout>;
    const finish = (): void => {
      clearTimeout(timer);
      window.removeEventListener("message", onMessage);
      signal.removeEventListener("abort", stop);
      frame.remove();
    };
    const stop = (): void => {
      finish();
      reject(new Error("stopped"));
    };
    const wait = (): void => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        finish();
        reject(new Error("analyzer-silent"));
      }, ANALYZE_SILENCE_MS);
    };
    const onMessage = (event: MessageEvent): void => {
      if (event.source !== frame.contentWindow || event.origin !== origin) return;
      const message = event.data as AnalyzerMessage;
      wait();
      if (message.type === ANALYZE_READY) {
        const request: AnalyzeRequest = { type: ANALYZE_REQUEST, bytes, duration };
        frame.contentWindow?.postMessage(request, origin, [bytes]);
      } else if (message.type === ANALYZE_PROGRESS) onProgress(message.fraction);
      else if (message.type === ANALYZE_PULSE) onPulse(message.pulse);
      else if (message.type === ANALYZE_DONE) {
        finish();
        resolve(message.result);
      } else {
        finish();
        reject(new Error(message.message));
      }
    };
    if (signal.aborted) {
      stop();
      return;
    }
    signal.addEventListener("abort", stop, { once: true });
    window.addEventListener("message", onMessage);
    wait();
    document.documentElement.append(frame);
  });
}
