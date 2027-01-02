// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";

import { cleanup, render, screen } from "@testing-library/react";

import type * as Components from "@/components";

import { App } from "./App";

vi.mock("@/components", async (original) => {
  const real = await original<typeof Components>();
  const broken = () => {
    throw new Error("broken window");
  };
  const named = (name: string) => () => <p>{name}</p>;
  return {
    ErrorBoundary: real.ErrorBoundary,
    ProgressMarkers: named("markers"),
    Timeline: named("timeline"),
    Drawer: named("drawer"),
    Taskbar: named("taskbar"),
    LoopControls: broken,
    PageInstrument: named("instrument"),
    ChordWindow: named("dial"),
    SaveNotice: named("notice"),
  };
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe("App", () => {
  it("keeps every other part on screen when one breaks", () => {
    const logged = vi.spyOn(console, "error").mockImplementation(() => undefined);
    render(<App />);
    for (const name of ["markers", "timeline", "drawer", "taskbar", "instrument", "dial", "notice"])
      expect(screen.getByText(name)).toBeDefined();
    expect(logged).toHaveBeenCalled();
  });
});
