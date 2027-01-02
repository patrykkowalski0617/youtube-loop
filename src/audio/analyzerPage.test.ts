// @vitest-environment jsdom
import { beforeEach, describe, expect, it, vi } from "vitest";

import { flushAsync } from "../testing/flush";

import { ANALYZE_REQUEST } from "./protocol";

const HOST = "https://www.youtube.com";
const work = vi.hoisted(() => ({ decodeTrack: vi.fn(), heardSong: vi.fn() }));
vi.mock("./decodeTrack", () => ({ decodeTrack: work.decodeTrack }));
vi.mock("./chordModel", () => ({ heardSong: work.heardSong }));

const replies = vi.spyOn(window.parent, "postMessage").mockImplementation(() => undefined);
await import("./analyzerPage");
const greeting = replies.mock.calls.slice();

const ask = async (data: unknown, origin = HOST): Promise<unknown[]> => {
  window.dispatchEvent(new MessageEvent("message", { data, origin, source: window.parent }));
  await flushAsync();
  return replies.mock.calls.map(([message]): unknown => message);
};
const REQUEST = { type: ANALYZE_REQUEST, bytes: new ArrayBuffer(4), duration: 60 };

describe("analyzer page", () => {
  beforeEach(() => {
    replies.mockClear();
    work.decodeTrack.mockImplementation((_bytes, _duration, onProgress: (f: number) => void) => {
      onProgress(1);
      return Promise.resolve(new Float32Array(22_050));
    });
    work.heardSong.mockImplementation((_samples, onProgress: (f: number) => void) => {
      onProgress(1);
      return Promise.resolve("song");
    });
  });

  it("says it is ready, only to YouTube", () => {
    expect(greeting).toEqual([[{ type: "ytloop-analyzer-ready" }, HOST]]);
  });

  it("reports growing progress, the pulse and the song", async () => {
    const answers = (await ask(REQUEST)) as { type: string; fraction?: number; result?: unknown }[];
    expect(answers.map(({ type }) => type)).toEqual([
      "ytloop-analyze-progress",
      "ytloop-analyze-pulse",
      "ytloop-analyze-progress",
      "ytloop-analyze-done",
    ]);
    expect(answers[0]?.fraction).toBeLessThan(0.1);
    expect(answers[2]?.fraction).toBe(1);
    expect(answers[3]?.result).toBe("song");
  });

  it("names the reason when it fails", async () => {
    work.decodeTrack.mockRejectedValue(new Error("too-long"));
    expect(await ask(REQUEST)).toEqual([{ type: "ytloop-analyze-failed", message: "too-long" }]);
  });

  it("ignores other pages and incomplete requests", async () => {
    expect(await ask(REQUEST, "https://elsewhere.example")).toEqual([]);
    expect(await ask({ type: ANALYZE_REQUEST })).toEqual([]);
    expect(await ask(null)).toEqual([]);
  });
});
