import { beforeEach, describe, expect, it, vi } from "vitest";

import { createPressDrag, type PressDrag, PRIMARY_BUTTON, sideways, upwards } from "./pressDrag";

const DEAD_ZONE_PX = 3;
const POINTER = 7;
const OTHER_POINTER = 8;

const setPointerCapture = vi.fn();
const node = { setPointerCapture } as unknown as Element;
const at = (clientX: number, clientY = 0, pointerId = POINTER, button = PRIMARY_BUTTON) => ({
  clientX,
  clientY,
  pointerId,
  button,
});

let drag: PressDrag;

beforeEach(() => {
  setPointerCapture.mockClear();
  drag = createPressDrag(sideways, DEAD_ZONE_PX);
});

describe("createPressDrag", () => {
  it("reports how far the held pointer went from the press", () => {
    expect(drag.press(at(10), node)).toBe(true);
    expect(setPointerCapture).toHaveBeenCalledWith(POINTER);
    expect(drag.travelled(at(30))).toBe(20);
    expect(drag.travelled(at(5))).toBe(-5);
  });

  it("measures upwards as more", () => {
    drag = createPressDrag(upwards, DEAD_ZONE_PX);
    drag.press(at(0, 100), node);
    expect(drag.travelled(at(0, 60))).toBe(40);
  });

  it("waits for the dead zone once, then follows back through it", () => {
    drag.press(at(10), node);
    expect(drag.travelled(at(12))).toBeNull();
    expect(drag.travelled(at(13))).toBe(3);
    expect(drag.travelled(at(11))).toBe(1);
  });

  it("leaves other buttons and other pointers alone", () => {
    expect(drag.press(at(10, 0, POINTER, 2), node)).toBe(false);
    expect(drag.travelled(at(50))).toBeNull();
    drag.press(at(10), node);
    expect(drag.travelled(at(50, 0, OTHER_POINTER))).toBeNull();
    expect(drag.release(at(50, 0, OTHER_POINTER))).toBe(false);
    expect(drag.travelled(at(50))).toBe(40);
  });

  it("stops at the release and says once that there was a drag", () => {
    drag.press(at(10), node);
    drag.travelled(at(50));
    expect(drag.release(at(50))).toBe(true);
    expect(drag.travelled(at(90))).toBeNull();
    expect(drag.consumeDrag()).toBe(true);
    expect(drag.consumeDrag()).toBe(false);
  });

  it("forgets an old drag at the next press", () => {
    drag.press(at(10), node);
    drag.travelled(at(50));
    drag.release(at(50));
    drag.press(at(50), node);
    expect(drag.consumeDrag()).toBe(false);
  });
});
