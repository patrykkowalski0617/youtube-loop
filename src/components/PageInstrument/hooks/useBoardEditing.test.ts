// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { act, renderHook } from "@testing-library/react";

import { defaultVideoSettings, type FretPoint } from "@/core";
import { playerState, setPlayerState, updateSettings } from "@/player";
import { installChromeMock, uninstallChromeMock } from "@/testing/chromeMock";

import { useBoardEditing } from "./useBoardEditing";

const POINT: FretPoint = {
  id: "one",
  time: 10,
  state: {
    musicKey: "C",
    baseChordKey: "BaseChord1",
    mode: "ionian",
    shape: { shapeKey: "M7", offset: 0 },
    range: null,
  },
};

const THIRD = 1;
const SEVENTH = 3;

describe("useBoardEditing", () => {
  beforeEach(() => {
    installChromeMock();
    setPlayerState({ videoId: "video" });
    updateSettings({ ...defaultVideoSettings(), points: [POINT] });
  });

  afterEach(() => {
    setPlayerState({ videoId: null });
    uninstallChromeMock();
  });

  it("changes the targets starting from the ones proposed on the board", () => {
    const { result } = renderHook(() => useBoardEditing(POINT, null, POINT, [THIRD]));
    act(() => {
      result.current?.onTargetToggle({ sharpNoteName: "B" });
    });
    expect(playerState().settings.points[0]?.state?.targetNoteIndices).toEqual([THIRD, SEVENTH]);
  });
});
