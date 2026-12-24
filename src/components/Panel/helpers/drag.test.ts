// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { defaultGlobalSettings } from "@/core";
import { playerState, setPlayerState } from "@/player";
import { installChromeMock, uninstallChromeMock } from "@/testing/chromeMock";
import { FRAGMENT_ASIDE_ID } from "@/ui";

import { beginPanelDrag, isDragHandle } from "./drag";
import { panelIds } from "./panelIds";

const VIEWPORT_WIDTH = 1000;
const VIEWPORT_HEIGHT = 800;
const PANEL_WIDTH = 300;
const PANEL_HEIGHT = 400;
const GRAB_X = 120;
const GRAB_Y = 40;

let panel: HTMLElement;
let stop: () => void = () => undefined;

const byId = (id: string): HTMLElement => document.getElementById(id) ?? document.body;

const grab = (target: HTMLElement, x: number, y: number): void => {
  if (isDragHandle(target)) stop = beginPanelDrag(panel, { clientX: x, clientY: y });
};

const mouse = (type: string, x: number, y: number): void => {
  window.dispatchEvent(new MouseEvent(type, { clientX: x, clientY: y }));
};

describe("isDragHandle", () => {
  beforeEach(() => {
    document.body.innerHTML = `<div id="${panelIds.drag}"><span id="title"></span><button id="close"></button></div><div id="${FRAGMENT_ASIDE_ID}"><ul><li id="row"></li></ul></div><section id="elsewhere"></section>`;
  });

  it("takes the header and the fragment aside, whatever sits inside them", () => {
    expect(isDragHandle(byId(panelIds.drag))).toBe(true);
    expect(isDragHandle(byId("title"))).toBe(true);
    expect(isDragHandle(byId(FRAGMENT_ASIDE_ID))).toBe(true);
  });

  it("refuses controls, the list and anything outside the handles", () => {
    expect(isDragHandle(byId("close"))).toBe(false);
    expect(isDragHandle(byId("row"))).toBe(false);
    expect(isDragHandle(byId("elsewhere"))).toBe(false);
    expect(isDragHandle(null)).toBe(false);
  });
});

describe("beginPanelDrag", () => {
  beforeEach(() => {
    installChromeMock();
    window.innerWidth = VIEWPORT_WIDTH;
    window.innerHeight = VIEWPORT_HEIGHT;
    setPlayerState({ global: defaultGlobalSettings() });
    document.body.innerHTML = `<div id="panel"><div id="${panelIds.drag}"></div></div>`;
    panel = byId("panel");
    Object.defineProperty(panel, "offsetWidth", { value: PANEL_WIDTH, configurable: true });
    Object.defineProperty(panel, "offsetHeight", { value: PANEL_HEIGHT, configurable: true });
  });

  afterEach(() => {
    stop();
    uninstallChromeMock();
  });

  it("moves the panel by the drag delta and remembers the position", () => {
    grab(byId(panelIds.drag), GRAB_X, GRAB_Y);
    mouse("mousemove", GRAB_X + 100, GRAB_Y + 60);
    expect(panel.style.left).toBe("100px");
    expect(panel.style.top).toBe("60px");
    expect(playerState().global.panelX).toBeCloseTo(100 / (VIEWPORT_WIDTH - PANEL_WIDTH));
    expect(playerState().global.panelY).toBeCloseTo(60 / (VIEWPORT_HEIGHT - PANEL_HEIGHT));
  });

  it("never lets the panel leave the viewport", () => {
    grab(byId(panelIds.drag), 0, 0);
    mouse("mousemove", VIEWPORT_WIDTH * 2, VIEWPORT_HEIGHT * 2);
    expect(panel.style.left).toBe(`${VIEWPORT_WIDTH - PANEL_WIDTH}px`);
    expect(panel.style.top).toBe(`${VIEWPORT_HEIGHT - PANEL_HEIGHT}px`);
    mouse("mousemove", -500, -500);
    expect(panel.style.left).toBe("0px");
    expect(panel.style.top).toBe("0px");
  });

  it("stops following the mouse after the button is released", () => {
    grab(byId(panelIds.drag), GRAB_X, GRAB_Y);
    mouse("mousemove", GRAB_X + 100, GRAB_Y + 60);
    mouse("mouseup", 0, 0);
    mouse("mousemove", GRAB_X + 300, GRAB_Y + 300);
    expect(panel.style.left).toBe("100px");
  });

  it("stops following the mouse when called off", () => {
    grab(byId(panelIds.drag), GRAB_X, GRAB_Y);
    stop();
    mouse("mousemove", GRAB_X + 100, GRAB_Y + 60);
    expect(panel.style.left).toBe("");
  });
});
