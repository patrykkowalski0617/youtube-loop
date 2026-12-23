// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";

import { bindFragmentHover, HOVERED_CLASS, markHovered } from "./fragmentHover";
import { isHovered, setHovered } from "./fragmentState";

const fire = (target: HTMLElement, type: string): void => {
  target.dispatchEvent(new Event(type));
};

function bound(id: string): HTMLElement {
  const node = document.createElement("div");
  bindFragmentHover(node, id);
  return node;
}

afterEach(() => {
  setHovered(null);
});

describe("fragment hover", () => {
  it("hovers the fragment when the pointer enters its element", () => {
    fire(bound("a"), "pointerenter");
    expect(isHovered("a")).toBe(true);
  });

  it("clears the hover when the pointer leaves", () => {
    const node = bound("a");
    fire(node, "pointerenter");
    fire(node, "pointerleave");
    expect(isHovered("a")).toBe(false);
  });

  it("leaves a fragment hovered elsewhere alone when another element is left", () => {
    const first = bound("a");
    fire(first, "pointerenter");
    fire(bound("b"), "pointerenter");
    fire(first, "pointerleave");
    expect(isHovered("b")).toBe(true);
  });

  it("marks only the element of the hovered fragment", () => {
    const first = document.createElement("div");
    const second = document.createElement("div");
    setHovered("b");
    markHovered(first, "a");
    markHovered(second, "b");
    expect(first.classList.contains(HOVERED_CLASS)).toBe(false);
    expect(second.classList.contains(HOVERED_CLASS)).toBe(true);
  });
});
