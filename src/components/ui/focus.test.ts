// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from "vitest";

import { isFocused } from "./focus";

let light: HTMLInputElement;
let shadowed: HTMLInputElement;

describe("isFocused", () => {
  beforeEach(() => {
    document.body.replaceChildren();
    light = document.createElement("input");
    const host = document.createElement("div");
    shadowed = document.createElement("input");
    host.attachShadow({ mode: "open" }).append(shadowed);
    document.body.append(light, host);
  });

  it("tells a focused field in the page from one that is not", () => {
    light.focus();
    expect(isFocused(light)).toBe(true);
    expect(isFocused(shadowed)).toBe(false);
  });

  it("sees focus inside a shadow root, where the document reports only the host", () => {
    shadowed.focus();
    expect(isFocused(shadowed)).toBe(true);
    expect(isFocused(light)).toBe(false);
  });

  it("treats a detached node as not focused", () => {
    expect(isFocused(document.createElement("input"))).toBe(false);
  });
});
