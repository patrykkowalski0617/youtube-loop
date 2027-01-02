import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { act, renderHook } from "@testing-library/react";

import { type MatchMediaStub, stubMatchMedia } from "#test/matchMedia";

import { useMediaQuery } from "./useMediaQuery";

const PHONE = "(max-width: 767px)";
const DESKTOP = "(min-width: 1024px)";

let media: MatchMediaStub;

beforeEach(() => {
  media = stubMatchMedia({ [PHONE]: true });
});

afterEach(() => {
  media.restore();
});

describe("useMediaQuery", () => {
  it("answers from the screen as it already is, without waiting for a change", () => {
    expect(renderHook(() => useMediaQuery(PHONE)).result.current).toBe(true);
    expect(renderHook(() => useMediaQuery(DESKTOP)).result.current).toBe(false);
  });

  it("follows the screen being resized past the breakpoint", () => {
    const { result } = renderHook(() => useMediaQuery(DESKTOP));

    act(() => {
      media.set(DESKTOP, true);
    });
    expect(result.current).toBe(true);

    act(() => {
      media.set(DESKTOP, false);
    });
    expect(result.current).toBe(false);
  });

  it("ignores a breakpoint it was not asked about", () => {
    const { result } = renderHook(() => useMediaQuery(DESKTOP));

    act(() => {
      media.set(PHONE, false);
    });

    expect(result.current).toBe(false);
  });

  it("switches over to a new breakpoint it is handed", () => {
    const { result, rerender } = renderHook((query: string) => useMediaQuery(query), {
      initialProps: DESKTOP,
    });

    expect(result.current).toBe(false);
    rerender(PHONE);

    expect(result.current).toBe(true);
  });

  it("stops listening to the breakpoint it left behind", () => {
    const { rerender } = renderHook((query: string) => useMediaQuery(query), {
      initialProps: DESKTOP,
    });

    rerender(PHONE);

    expect(media.listenerCount()).toBe(1);
  });

  it("stops listening once it goes away", () => {
    const { unmount } = renderHook(() => useMediaQuery(PHONE));

    unmount();

    expect(media.listenerCount()).toBe(0);
  });
});
