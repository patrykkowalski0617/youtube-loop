// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from "vitest";

import { FRAGMENT_ASIDE_ID } from "./dom";
import { placeAside } from "./panelAside";

const VIEWPORT_WIDTH = 1000;
const FLIPPED_CLASS = "aside-left";

let panel: HTMLElement;
let aside: HTMLElement;

const asideRightEdge = (right: number): void => {
  aside.getBoundingClientRect = () => ({ right }) as DOMRect;
};

describe("placeAside", () => {
  beforeEach(() => {
    window.innerWidth = VIEWPORT_WIDTH;
    document.body.innerHTML = `<div id="panel"><aside id="${FRAGMENT_ASIDE_ID}"></aside></div>`;
    panel = document.getElementById("panel") ?? document.body;
    aside = document.getElementById(FRAGMENT_ASIDE_ID) ?? document.body;
  });

  it("keeps the list on the right while it fits on screen", () => {
    asideRightEdge(VIEWPORT_WIDTH - 1);
    placeAside(panel);
    expect(panel.classList.contains(FLIPPED_CLASS)).toBe(false);
  });

  it("moves the list to the left when it would leave the screen", () => {
    asideRightEdge(VIEWPORT_WIDTH + 1);
    placeAside(panel);
    expect(panel.classList.contains(FLIPPED_CLASS)).toBe(true);
  });

  it("moves it back once there is room again", () => {
    asideRightEdge(VIEWPORT_WIDTH + 1);
    placeAside(panel);
    asideRightEdge(VIEWPORT_WIDTH - 1);
    placeAside(panel);
    expect(panel.classList.contains(FLIPPED_CLASS)).toBe(false);
  });

  it("leaves the list alone while the panel is hidden", () => {
    panel.hidden = true;
    asideRightEdge(VIEWPORT_WIDTH + 1);
    placeAside(panel);
    expect(panel.classList.contains(FLIPPED_CLASS)).toBe(false);
  });

  it("copes with a panel that has no list", () => {
    document.body.innerHTML = '<div id="bare"></div>';
    expect(() => {
      placeAside(document.getElementById("bare") ?? document.body);
    }).not.toThrow();
  });
});
