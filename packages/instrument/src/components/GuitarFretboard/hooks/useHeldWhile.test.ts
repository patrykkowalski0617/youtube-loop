import { describe, expect, it } from "vitest";

import { renderHook } from "@testing-library/react";

import { useHeldWhile } from "./useHeldWhile";

const mount = (live: string, holding: boolean) =>
  renderHook(
    (props: { live: string; holding: boolean }) => useHeldWhile(props.live, props.holding),
    {
      initialProps: { live, holding },
    },
  );

describe("useHeldWhile", () => {
  it("follows the live value", () => {
    const held = mount("a", false);
    held.rerender({ live: "b", holding: false });

    expect(held.result.current).toBe("b");
  });

  it("keeps the value from the moment the holding began", () => {
    const held = mount("a", false);
    held.rerender({ live: "b", holding: true });
    held.rerender({ live: "c", holding: true });

    expect(held.result.current).toBe("b");
  });

  it("returns to the live value, and holds a new one the next time", () => {
    const held = mount("a", true);
    held.rerender({ live: "b", holding: false });
    expect(held.result.current).toBe("b");

    held.rerender({ live: "c", holding: true });
    held.rerender({ live: "d", holding: true });
    expect(held.result.current).toBe("c");
  });
});
