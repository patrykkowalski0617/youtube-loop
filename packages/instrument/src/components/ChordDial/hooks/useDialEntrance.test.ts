import { beforeEach, describe, expect, it, vi } from "vitest";

import { renderHook } from "@testing-library/react";

const freshHook = async () => (await import("./useDialEntrance")).useDialEntrance;

beforeEach(() => {
  vi.resetModules();
});

describe("useDialEntrance", () => {
  it("makes an entrance the first time a dial is shown on the page", async () => {
    const entrance = renderHook(await freshHook());
    entrance.rerender();

    expect(entrance.result.current).toBe(true);
  });

  it("shows every later dial at once", async () => {
    const useDialEntrance = await freshHook();
    renderHook(useDialEntrance).unmount();

    expect(renderHook(useDialEntrance).result.current).toBe(false);
  });
});
