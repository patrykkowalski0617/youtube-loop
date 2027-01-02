// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { type MouseEvent } from "react";

import { act, cleanup, renderHook } from "@testing-library/react";

import { defaultGlobalSettings } from "@/core";
import { moveWindow, playerState, updateGlobal } from "@/player";
import { installChromeMock, uninstallChromeMock } from "@/testing/chromeMock";
import { placeNode, sizeNode } from "@/testing/layout";
import { dragTo, letGo } from "@/testing/pointer";

import { useWindowPlacement } from "./useWindowPlacement";

const WIDTH = 224;
const HEIGHT = 168;

let node: HTMLElement;

const mount = (isHandle: boolean) => {
  const ref = { current: node };
  const handle = (): boolean => isHandle;
  const { result } = renderHook(() => useWindowPlacement("tempo", ref, true, handle));
  act(() => {
    result.current({
      clientX: 0,
      clientY: 0,
      target: node,
      preventDefault: vi.fn(),
    } as unknown as MouseEvent);
  });
};

describe("useWindowPlacement", () => {
  beforeEach(() => {
    installChromeMock();
    Object.assign(window, { innerWidth: 1024, innerHeight: 768 });
    node = document.createElement("div");
    sizeNode(node, { width: WIDTH, height: HEIGHT });
    placeNode(node, {});
    moveWindow("tempo", { x: 0.5, y: 0.5 });
  });

  afterEach(() => {
    cleanup();
    updateGlobal(defaultGlobalSettings());
    uninstallChromeMock();
  });

  it("puts the window where it was left and lets it be dragged by its handle", () => {
    mount(true);
    expect([node.style.left, node.style.top]).toEqual(["400px", "300px"]);
    dragTo(window, { x: 200, y: 450 });
    letGo(window);
    expect(playerState().global.windows.tempo.spot).toEqual({ x: 0.25, y: 0.75 });
  });

  it("does not move when something else is grabbed", () => {
    mount(false);
    dragTo(window, { x: 200, y: 450 });
    expect(node.style.left).toBe("400px");
  });
});
