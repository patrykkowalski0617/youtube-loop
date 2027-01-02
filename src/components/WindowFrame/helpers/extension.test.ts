// @vitest-environment jsdom
import { describe, expect, it } from "vitest";

import { sizeNode } from "@/testing/layout";

import { boxWithoutExtension, extensionWidth } from "./extension";

const frameWith = (extension: number | null): HTMLElement => {
  const frame = document.createElement("div");
  sizeNode(frame, { width: 500, height: 200 });
  if (extension !== null) {
    const part = document.createElement("div");
    part.dataset.windowExtension = "";
    sizeNode(part, { width: extension });
    frame.append(part);
  }
  return frame;
};

describe("a window with an extension", () => {
  it("is placed as if the extension were not there", () => {
    expect(extensionWidth(frameWith(120))).toBe(120);
    expect(boxWithoutExtension(frameWith(120))).toEqual({ width: 380, height: 200 });
  });

  it("is its own size when it has none", () => {
    expect(boxWithoutExtension(frameWith(null))).toEqual({ width: 500, height: 200 });
  });
});
