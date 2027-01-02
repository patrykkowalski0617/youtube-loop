// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { installChromeMock, uninstallChromeMock } from "../testing/chromeMock";

import { analyzeAudio, capturedAudio } from "./host";
import {
  ANALYZE_DONE,
  ANALYZE_FAILED,
  ANALYZE_PROGRESS,
  ANALYZE_PULSE,
  ANALYZE_READY,
  ANALYZE_REQUEST,
  ANALYZER_PATH,
  type AnalyzerMessage,
  type HeardSong,
  TAP_REPLY,
} from "./protocol";

const LONG_MS = 200_000;
const SONG: HeardSong = {
  activations: { beat: new Float32Array(), downbeat: new Float32Array() },
  grid: null,
  chords: [],
};

const receive = (data: unknown, from: Partial<MessageEventInit> = {}): void => {
  window.dispatchEvent(new MessageEvent("message", { data, source: window, ...from }));
};

beforeEach(() => {
  vi.useFakeTimers();
  installChromeMock();
});

afterEach(() => {
  vi.useRealTimers();
  uninstallChromeMock();
});

describe("capturedAudio", () => {
  const bytes = new ArrayBuffer(4);

  it("gives the recording the tap sent", async () => {
    const audio = capturedAudio();
    receive({ type: "other" });
    receive({ type: TAP_REPLY, bytes, complete: true }, { source: null });
    receive({ type: TAP_REPLY, bytes, complete: true });
    expect(await audio).toBe(bytes);
  });

  it("refuses a recording that was cut", async () => {
    const audio = capturedAudio();
    receive({ type: TAP_REPLY, bytes, complete: false });
    await expect(audio).rejects.toThrow("too-long");
  });

  it("does not wait forever for a tap that is not there", async () => {
    const outcome = expect(capturedAudio()).rejects.toThrow("tap-missing");
    await vi.advanceTimersByTimeAsync(LONG_MS);
    await outcome;
  });
});

describe("analyzeAudio", () => {
  const bytes = new ArrayBuffer(4);

  function start() {
    const stop = new AbortController();
    const onProgress = vi.fn();
    const onPulse = vi.fn();
    const result = analyzeAudio(bytes, 60, { signal: stop.signal, onProgress, onPulse });
    const frame = document.querySelector("iframe");
    if (!frame?.contentWindow) throw new Error("no analyzer");
    const post = vi.spyOn(frame.contentWindow, "postMessage").mockImplementation(() => undefined);
    const { origin } = new URL(chrome.runtime.getURL(ANALYZER_PATH));
    const say = (message: AnalyzerMessage, from = origin): void => {
      receive(message, { source: frame.contentWindow, origin: from });
    };
    return { stop, onProgress, onPulse, result, post, say };
  }
  const analyzers = (): number => document.querySelectorAll("iframe").length;

  it("sends the recording when the analyzer is ready and passes on its news", async () => {
    const { onProgress, onPulse, result, post, say } = start();
    expect(post).not.toHaveBeenCalled();
    say({ type: ANALYZE_READY });
    expect(post.mock.calls[0]?.[0]).toEqual({ type: ANALYZE_REQUEST, bytes, duration: 60 });
    const pulse = new Uint8Array([1]);
    say({ type: ANALYZE_PROGRESS, fraction: 0.5 });
    say({ type: ANALYZE_PULSE, pulse });
    say({ type: ANALYZE_DONE, result: SONG });
    expect(await result).toBe(SONG);
    expect(onProgress).toHaveBeenCalledWith(0.5);
    expect(onPulse).toHaveBeenCalledWith(pulse);
    expect(analyzers()).toBe(0);
  });

  it("does not listen to anyone else", () => {
    const { onProgress, result, say, stop } = start();
    say({ type: ANALYZE_PROGRESS, fraction: 0.5 }, "https://elsewhere.example");
    receive({ type: ANALYZE_PROGRESS, fraction: 0.5 });
    expect(onProgress).not.toHaveBeenCalled();
    result.catch(() => undefined);
    stop.abort();
  });

  it("reports the reason of a failure and clears up", async () => {
    const { result, say } = start();
    say({ type: ANALYZE_FAILED, message: "unreadable-audio" });
    await expect(result).rejects.toThrow("unreadable-audio");
    expect(analyzers()).toBe(0);
  });

  it("stops at once when asked to, also before it began", async () => {
    const { result, stop } = start();
    stop.abort();
    await expect(result).rejects.toThrow("stopped");
    const watch = { signal: stop.signal, onProgress: vi.fn(), onPulse: vi.fn() };
    await expect(analyzeAudio(bytes, 60, watch)).rejects.toThrow("stopped");
    expect(analyzers()).toBe(0);
  });

  it("gives up on a silent analyzer, but not on one that still reports", async () => {
    const { result, say } = start();
    const outcome = expect(result).rejects.toThrow("analyzer-silent");
    await vi.advanceTimersByTimeAsync(LONG_MS / 2);
    say({ type: ANALYZE_PROGRESS, fraction: 0.1 });
    await vi.advanceTimersByTimeAsync(LONG_MS / 2);
    expect(analyzers()).toBe(1);
    await vi.advanceTimersByTimeAsync(LONG_MS);
    await outcome;
    expect(analyzers()).toBe(0);
  });
});
