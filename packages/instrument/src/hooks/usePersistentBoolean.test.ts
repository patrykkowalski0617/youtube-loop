import { describe, expect, it } from "vitest";

import { renderHook } from "@testing-library/react";

import { usePersistentBoolean } from "./usePersistentBoolean";

const track = (condition: boolean) =>
  renderHook((next: boolean) => usePersistentBoolean(next), {
    initialProps: condition,
  });

describe("usePersistentBoolean", () => {
  it("mirrors the condition for as long as it has not moved", () => {
    const { result, rerender } = track(false);

    expect(result.current).toBe(false);
    rerender(false);
    expect(result.current).toBe(false);
  });

  it("follows the condition the first time it moves", () => {
    const { result, rerender } = track(false);

    rerender(true);

    expect(result.current).toBe(true);
  });

  it("stays moved once it has moved, however the condition wobbles after", () => {
    const { result, rerender } = track(false);

    rerender(true);
    rerender(false);
    expect(result.current).toBe(true);

    rerender(true);
    rerender(false);
    expect(result.current).toBe(true);
  });

  it("latches the same way round when it starts out true", () => {
    const { result, rerender } = track(true);

    expect(result.current).toBe(true);

    rerender(false);
    expect(result.current).toBe(false);

    rerender(true);
    expect(result.current).toBe(false);
  });
});
