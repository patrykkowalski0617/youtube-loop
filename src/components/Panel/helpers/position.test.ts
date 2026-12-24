// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { defaultGlobalSettings } from "@/core";
import { setPlayerState } from "@/player";

import { applyStoredPosition, placePanel } from "./position";

const WIDE = 1000;
const TALL = 800;
const PANEL_WIDTH = 300;
const PANEL_HEIGHT = 400;
const FAR_CORNER = 1;

let panel: HTMLElement;

const resize = (width: number, height: number): void => {
  window.innerWidth = width;
  window.innerHeight = height;
};

beforeEach(() => {
  document.body.innerHTML = '<div id="panel"></div>';
  panel = document.getElementById("panel") ?? document.body;
  Object.defineProperty(panel, "offsetWidth", { value: PANEL_WIDTH, configurable: true });
  Object.defineProperty(panel, "offsetHeight", { value: PANEL_HEIGHT, configurable: true });
  resize(WIDE, TALL);
  setPlayerState({
    global: { ...defaultGlobalSettings(), panelX: FAR_CORNER, panelY: FAR_CORNER },
  });
});

afterEach(() => {
  setPlayerState({ global: defaultGlobalSettings() });
});

describe("placePanel", () => {
  it("pins the panel to the left and top corner", () => {
    placePanel(panel, 10, 20);
    expect(panel.style.left).toBe("10px");
    expect(panel.style.top).toBe("20px");
    expect(panel.style.right).toBe("auto");
    expect(panel.style.bottom).toBe("auto");
  });
});

describe("applyStoredPosition", () => {
  it("keeps the panel inside after the window shrinks", () => {
    applyStoredPosition(panel);
    expect(panel.style.left).toBe(`${WIDE - PANEL_WIDTH}px`);
    resize(PANEL_WIDTH + 100, PANEL_HEIGHT + 50);
    applyStoredPosition(panel);
    expect(panel.style.left).toBe("100px");
    expect(panel.style.top).toBe("50px");
  });

  it("pins it to the corner when the window is smaller than the panel", () => {
    resize(PANEL_WIDTH / 2, PANEL_HEIGHT / 2);
    applyStoredPosition(panel);
    expect(panel.style.left).toBe("0px");
    expect(panel.style.top).toBe("0px");
  });

  it("leaves a panel that was never dragged to the stylesheet", () => {
    setPlayerState({ global: defaultGlobalSettings() });
    applyStoredPosition(panel);
    expect(panel.style.left).toBe("");
  });

  it("leaves a hidden panel where it is", () => {
    panel.hidden = true;
    applyStoredPosition(panel);
    expect(panel.style.left).toBe("");
  });
});
