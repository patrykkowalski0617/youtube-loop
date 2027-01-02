import { describe, expect, it, vi } from "vitest";

import { type PointerEvent } from "react";

import { renderHook } from "@testing-library/react";

import { chordDialHarness } from "#test/chordDialHarness";

import { useFaceGrab } from "./useFaceGrab";

const grabWith = (onFaceGrab: ((event: PointerEvent<HTMLDivElement>) => void) | undefined) =>
  renderHook(useFaceGrab, chordDialHarness("ionian", null, { onFaceGrab })).result.current;

const press = (button: number, target: string) =>
  ({ button, target, currentTarget: "face" }) as unknown as PointerEvent<HTMLDivElement>;

describe("useFaceGrab", () => {
  it("is not grabbable when nobody asked for it", () => {
    expect(grabWith(undefined)).toEqual({ grabbable: false, onPointerDown: undefined });
  });

  it("passes on a press of the main button on the bare face", () => {
    const onFaceGrab = vi.fn();
    const event = press(0, "face");

    grabWith(onFaceGrab).onPointerDown?.(event);

    expect(onFaceGrab).toHaveBeenCalledWith(event);
  });

  it.each([
    ["another button", press(2, "face")],
    ["something that lies on the face", press(0, "chip")],
  ])("ignores %s", (_name, event) => {
    const onFaceGrab = vi.fn();

    grabWith(onFaceGrab).onPointerDown?.(event);

    expect(onFaceGrab).not.toHaveBeenCalled();
  });
});
