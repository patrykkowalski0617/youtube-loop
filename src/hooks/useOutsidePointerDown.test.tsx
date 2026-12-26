// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { cleanup, renderHook } from "@testing-library/react";

import { useOutsidePointerDown } from "./useOutsidePointerDown";

let host: HTMLElement;
let inside: HTMLElement;
let outside: HTMLElement;
let calls: number;

const press = (target: Element): void => {
  target.dispatchEvent(new Event("pointerdown", { bubbles: true, composed: true }));
};

describe("useOutsidePointerDown", () => {
  beforeEach(() => {
    host = document.body.appendChild(document.createElement("div"));
    inside = document.createElement("button");
    host.attachShadow({ mode: "open" }).append(inside);
    outside = document.body.appendChild(document.createElement("button"));
    calls = 0;
    renderHook(() => {
      useOutsidePointerDown([{ current: inside }], () => {
        calls += 1;
      });
    });
  });

  afterEach(() => {
    cleanup();
    document.body.replaceChildren();
  });

  it("counts a press elsewhere on the page as outside", () => {
    press(outside);
    expect(calls).toBe(1);
  });

  it("keeps a press inside a shadow root from counting as outside", () => {
    press(inside);
    expect(calls).toBe(0);
  });
});
