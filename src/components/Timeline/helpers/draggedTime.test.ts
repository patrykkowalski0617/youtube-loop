import { describe, expect, it } from "vitest";

import { draggedTime } from "./draggedTime";

const SPAN = { originTime: 30, originX: 100, width: 600, duration: 600 };

describe("draggedTime", () => {
  it("moves in proportion to the distance dragged, both ways", () => {
    expect(draggedTime(SPAN, 112)).toBe(42);
    expect(draggedTime(SPAN, 90)).toBe(20);
  });

  it("stays inside the video", () => {
    expect(draggedTime(SPAN, -1000)).toBe(0);
    expect(draggedTime(SPAN, 10000)).toBe(600);
  });

  it("stays put when the strip has no width", () => {
    expect(draggedTime({ ...SPAN, width: 0 }, 400)).toBe(30);
  });
});
