// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { defaultGlobalSettings, patchWindows, type WindowId } from "@/core";
import { moveWindow, playerState, updateGlobal } from "@/player";
import { installChromeMock, uninstallChromeMock } from "@/testing/chromeMock";
import { placeNode, sizeNode } from "@/testing/layout";
import { stubResizeObserver } from "@/testing/resizeObserver";

import { arrangeWindows, registerDocked } from "./dockRegistry";

const KEY_TOP = 700;
const KEY_WIDTH = 40;

let removals: (() => void)[];

const open = (id: WindowId): void => {
  const { windows } = playerState().global;
  updateGlobal({ windows: patchWindows(windows, id, { mode: "open", spot: null }) });
};

const dock = (id: WindowId, keyLeft: number, width: number, height = 200): HTMLElement => {
  const key = document.createElement("button");
  key.dataset.task = id;
  placeNode(key, { left: keyLeft, top: KEY_TOP, width: KEY_WIDTH });
  const node = document.createElement("div");
  sizeNode(node, { width, height });
  document.body.append(key, node);
  open(id);
  removals.push(registerDocked(id, node));
  return node;
};

const leftOf = (node: HTMLElement): string => node.style.getPropertyValue("--ytloop-dock-left");
const modeOf = (id: WindowId): string => playerState().global.windows[id].mode;

describe("docked windows", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    installChromeMock();
    Object.assign(window, { innerWidth: 1024, innerHeight: 768 });
    sizeNode(document.documentElement, { width: 1024 });
    removals = [];
  });

  afterEach(() => {
    for (const remove of removals) remove();
    vi.runAllTimers();
    document.body.replaceChildren();
    updateGlobal(defaultGlobalSettings());
    uninstallChromeMock();
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  it("stand in the middle over their keys", () => {
    const tempo = dock("tempo", 500, 200);
    window.dispatchEvent(new Event("resize"));
    vi.runAllTimers();
    expect(leftOf(tempo)).toBe("420px");
  });

  it("move over when one of them changes its size", () => {
    const observer = stubResizeObserver();
    const tempo = dock("tempo", 500, 200);
    sizeNode(tempo, { width: 300, height: 200 });
    observer.resize();
    vi.runAllTimers();
    expect(leftOf(tempo)).toBe("370px");
    expect(tempo.style.getPropertyValue("--ytloop-dock-lift")).toBe("0px");
  });

  it("make room for each other", () => {
    const tempo = dock("tempo", 500, 200);
    const bars = dock("bars", 560, 200);
    window.dispatchEvent(new Event("resize"));
    vi.runAllTimers();
    const gap = Number.parseFloat(leftOf(bars)) - Number.parseFloat(leftOf(tempo));
    expect(gap).toBeGreaterThanOrEqual(200);
  });

  it("do not count one that was moved away by hand", () => {
    const tempo = dock("tempo", 500, 200);
    moveWindow("tempo", { x: 0, y: 0 });
    window.dispatchEvent(new Event("resize"));
    vi.runAllTimers();
    expect(leftOf(tempo)).toBe("");
  });

  it("come back to the dock when they are put in order", () => {
    const tempo = dock("tempo", 500, 200);
    moveWindow("tempo", { x: 0, y: 0 });
    arrangeWindows();
    vi.runAllTimers();
    expect(playerState().global.windows.tempo.spot).toBeNull();
    expect(leftOf(tempo)).toBe("420px");
  });

  it("give way, the chord first, when they do not all fit", () => {
    dock("tempo", 300, 600, 500);
    dock("chord", 600, 600, 500);
    arrangeWindows();
    expect([modeOf("chord"), modeOf("tempo")]).toEqual(["minimized", "open"]);
  });
});
