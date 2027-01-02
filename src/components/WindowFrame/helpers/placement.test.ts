// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { defaultGlobalSettings } from "@/core";
import { moveWindow, playerState, updateGlobal } from "@/player";
import { installChromeMock, uninstallChromeMock } from "@/testing/chromeMock";
import { placeNode, sizeNode } from "@/testing/layout";
import { dragTo, letGo } from "@/testing/pointer";

import { beginWindowDrag, settleWindow } from "./placement";

const WIDTH = 224;
const HEIGHT = 168;
const DOCK = { left: 400, top: 560 };

let node: HTMLElement;

const spot = () => playerState().global.windows.tempo.spot;

describe("the place of a window", () => {
  beforeEach(() => {
    installChromeMock();
    Object.assign(window, { innerWidth: 1024, innerHeight: 768 });
    node = document.createElement("div");
    sizeNode(node, { width: WIDTH, height: HEIGHT });
    placeNode(node, DOCK);
  });

  afterEach(() => {
    updateGlobal(defaultGlobalSettings());
    uninstallChromeMock();
  });

  it("is where the window was left, as a share of the free room", () => {
    moveWindow("tempo", { x: 0.5, y: 1 });
    settleWindow("tempo", node);
    expect(node.style.left).toBe("400px");
    expect(node.style.top).toBe("600px");
  });

  it("is left to the dock when the window was never moved", () => {
    node.style.left = "10px";
    settleWindow("tempo", node);
    expect(node.style.left).toBe("");
  });

  it("is not touched while the window is hidden", () => {
    moveWindow("tempo", { x: 0.5, y: 1 });
    node.hidden = true;
    settleWindow("tempo", node);
    expect(node.style.left).toBe("");
  });

  it("follows the pointer and is remembered", () => {
    beginWindowDrag("tempo", node, { clientX: DOCK.left + 10, clientY: DOCK.top + 10 });
    dragTo(window, { x: 210, y: 160 });
    expect([node.style.left, node.style.top]).toEqual(["200px", "150px"]);
    expect(spot()).toEqual({ x: 0.25, y: 0.25 });

    letGo(window);
    dragTo(window, { x: 500, y: 300 });
    expect(spot()).toEqual({ x: 0.25, y: 0.25 });
  });

  it("is the dock again when the window is brought back near it", () => {
    moveWindow("tempo", { x: 0, y: 0 });
    beginWindowDrag("tempo", node, { clientX: DOCK.left, clientY: DOCK.top });
    dragTo(window, { x: DOCK.left + 30, y: DOCK.top - 30 });
    expect(spot()).toBeNull();
    expect(node.style.left).toBe("");
    letGo(window);
  });
});
