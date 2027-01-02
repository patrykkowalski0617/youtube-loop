// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";

import { act, cleanup, renderHook } from "@testing-library/react";

import { usePresence } from "./usePresence";

const letAnimate = (): void => {
  Element.prototype.animate = () => ({}) as Animation;
};

const present = (shown: boolean) =>
  renderHook((props: { shown: boolean }) => usePresence(props.shown), { initialProps: { shown } });

describe("usePresence", () => {
  afterEach(() => {
    cleanup();
    Reflect.deleteProperty(Element.prototype, "animate");
  });

  it("stays on the page until the way out has been animated", () => {
    letAnimate();
    const { result, rerender } = present(true);
    rerender({ shown: false });
    expect(result.current).toMatchObject({ present: true, phase: "out" });

    act(() => {
      result.current.rest();
    });
    expect(result.current).toMatchObject({ present: false, phase: undefined });
  });

  it("animates the way in, but not what was there from the start", () => {
    letAnimate();
    const { result, rerender } = present(false);
    expect(result.current.phase).toBeUndefined();
    rerender({ shown: true });
    expect(result.current).toMatchObject({ present: true, phase: "in" });
  });

  it("goes at once where nothing can be animated", () => {
    const { result, rerender } = present(true);
    rerender({ shown: false });
    expect(result.current).toMatchObject({ present: false, phase: undefined });
  });
});
