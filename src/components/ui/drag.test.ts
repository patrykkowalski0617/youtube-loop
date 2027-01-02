// @vitest-environment jsdom
import { expect, it, vi } from "vitest";

import { dragTo, interrupt, letGo } from "@/testing/pointer";

import { followPointer } from "./drag";

it("follows the pointer to the release and no further", () => {
  const [onMove, onEnd] = [vi.fn(), vi.fn()];
  followPointer(onMove, onEnd);
  dragTo(window, { x: 5 });
  letGo(window);
  dragTo(window, { x: 9 });
  interrupt(window);
  expect(onMove).toHaveBeenCalledOnce();
  expect(onEnd).toHaveBeenCalledOnce();
});

it("can be told to stop", () => {
  const [onMove, onEnd] = [vi.fn(), vi.fn()];
  followPointer(onMove, onEnd)();
  dragTo(window, { x: 5 });
  letGo(window);
  expect(onMove).not.toHaveBeenCalled();
  expect(onEnd).not.toHaveBeenCalled();
});
