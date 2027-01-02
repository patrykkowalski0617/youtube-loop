// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";

import { act, cleanup, renderHook } from "@testing-library/react";

import { useMastheadCoverable } from "./useMastheadCoverable";

const scrollPageTo = (y: number): void => {
  Object.defineProperty(window, "scrollY", { configurable: true, value: y });
  window.dispatchEvent(new Event("scroll"));
};

describe("useMastheadCoverable", () => {
  afterEach(() => {
    cleanup();
    document.body.replaceChildren();
    scrollPageTo(0);
  });

  it("gives YouTube's bar back while the page is scrolled", () => {
    const { result } = renderHook(useMastheadCoverable);
    expect(result.current).toBe(true);
    act(() => {
      scrollPageTo(50);
    });
    expect(result.current).toBe(false);
  });

  it("gives it back while someone types a search", () => {
    document.body.innerHTML = '<div id="masthead-container"><input></div>';
    const { result } = renderHook(useMastheadCoverable);
    act(() => {
      document.querySelector("input")?.focus();
    });
    expect(result.current).toBe(false);
  });
});
