// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";

import { cleanup, renderHook } from "@testing-library/react";

import { useClassToggle } from "./useClassToggle";

describe("useClassToggle", () => {
  afterEach(cleanup);

  it("keeps one class in step and leaves the others alone", () => {
    const node = document.createElement("div");
    node.className = "other";
    const ref = { current: node };
    const { rerender } = renderHook(
      ({ on }) => {
        useClassToggle(ref, "is-on", on);
      },
      { initialProps: { on: true } },
    );
    expect(node.className).toBe("other is-on");
    rerender({ on: false });
    expect(node.className).toBe("other");
  });
});
