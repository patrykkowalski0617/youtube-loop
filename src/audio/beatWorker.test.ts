// @vitest-environment jsdom
import { beforeEach, describe, expect, it, vi } from "vitest";

import { flushAsync } from "../testing/flush";

const model = vi.hoisted(() => ({ beatActivations: vi.fn() }));
vi.mock("./beatModel", () => model);

const news = vi.spyOn(self, "postMessage").mockImplementation(() => undefined);
await import("./beatWorker");

const ask = async (): Promise<unknown[]> => {
  self.onmessage?.(new MessageEvent("message", { data: new Float32Array(1) }) as never);
  await flushAsync();
  return news.mock.calls.map(([message]): unknown => message);
};

describe("beat worker", () => {
  beforeEach(() => {
    news.mockClear();
  });

  it("reports progress and then what it heard", async () => {
    model.beatActivations.mockImplementation((_samples, onProgress: (f: number) => void) => {
      onProgress(0.5);
      return Promise.resolve("activations");
    });
    expect(await ask()).toEqual([{ fraction: 0.5 }, { activations: "activations" }]);
  });

  it("reports a failure", async () => {
    model.beatActivations.mockRejectedValue(new Error("no model"));
    expect(await ask()).toEqual([{ failure: "Error: no model" }]);
  });
});
