// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";

import { cleanup, renderHook } from "@testing-library/react";

import { dragTo, letPointersBeCaptured, press } from "@/testing/pointer";

import { useScrub } from "./useScrub";

describe("useScrub", () => {
  afterEach(cleanup);

  it("lets the field be dragged as long as it is on the page", () => {
    letPointersBeCaptured();
    const input = document.createElement("input");
    input.value = "1";
    const commit = vi.fn();
    const options = { step: 1, read: Number, format: String, commit };
    const { unmount } = renderHook(() => {
      useScrub({ current: input }, options);
    });
    const scrub = (): void => {
      press(input, { y: 100 });
      dragTo(input, { y: 20 });
    };

    scrub();
    expect(commit).toHaveBeenCalledOnce();
    expect(Number(input.value)).toBeGreaterThan(1);

    unmount();
    scrub();
    expect(commit).toHaveBeenCalledOnce();
  });
});
