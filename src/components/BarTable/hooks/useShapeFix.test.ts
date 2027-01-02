// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { act, cleanup, renderHook } from "@testing-library/react";

import { heardChordState, shapeIdOf } from "@/components/PackageSurface";
import { defaultVideoSettings, type FretPoint } from "@/core";
import { playerState, setPlayerState, updateSettings } from "@/player";
import { installChromeMock, uninstallChromeMock } from "@/testing/chromeMock";

import { useShapeFix } from "./useShapeFix";

const chordAt = (time: number, root: number): FretPoint => ({
  id: String(time),
  time,
  state: heardChordState({ root, family: "major", seventh: "none" }, 0),
});
const points = [chordAt(0, 0), chordAt(4, 7), chordAt(8, 0)];

const fix = (point: FretPoint | undefined) =>
  renderHook(() => useShapeFix(points, point, [])).result.current;

describe("useShapeFix", () => {
  beforeEach(() => {
    installChromeMock();
    setPlayerState({ videoId: "video" });
    updateSettings({ ...defaultVideoSettings(), points });
  });

  afterEach(() => {
    cleanup();
    setPlayerState({ videoId: null });
    updateSettings(defaultVideoSettings());
    uninstallChromeMock();
  });

  it("has nothing to offer without a chord", () => {
    expect(fix(undefined)).toBeNull();
    expect(fix({ id: "x", time: 0, state: null })).toBeNull();
  });

  it("names the chord and the shape it is shown with", () => {
    const shape = points[0]?.state?.shape;
    expect(fix(points[0])).toMatchObject({ chord: "C", current: shape && shapeIdOf(shape) });
  });

  it("gives the chosen shape to the chord wherever it returns, and to no other", () => {
    const shapes = fix(points[0]);
    const wanted = shapes?.proposed.find((shape) => shapeIdOf(shape) !== shapes.current);
    if (!shapes || !wanted) throw new Error("no other shape");

    act(() => {
      shapes.choose(wanted);
    });

    const keys = playerState().settings.points.map(({ state }) => state?.shape?.shapeKey);
    expect(keys).toEqual([wanted.shapeKey, points[1]?.state?.shape?.shapeKey, wanted.shapeKey]);
  });
});
