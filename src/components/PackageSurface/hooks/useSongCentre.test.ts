// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";

import { cleanup, renderHook } from "@testing-library/react";

import { defaultVideoSettings, type FretPoint } from "@/core";
import { setPlayerState, updateSettings } from "@/player";
import { heardChordState, signatureOf } from "../helpers";

import { useSongCentre } from "./useSongCentre";

const points: FretPoint[] = [0, 5, 7, 0].map((root, i) => ({
  id: String(i),
  time: i * 2,
  state: heardChordState({ root, family: "major", seventh: "none" }, 0),
}));

describe("useSongCentre", () => {
  afterEach(() => {
    cleanup();
    updateSettings(defaultVideoSettings());
    setPlayerState({ activePointId: null });
  });

  it("is the key at the point playback has reached", () => {
    updateSettings({ points });
    setPlayerState({ activePointId: "2" });
    const centre = renderHook(useSongCentre).result.current;
    expect(centre && signatureOf(centre)).toBe("C");
  });

  it("is unknown in a song without chords", () => {
    expect(renderHook(useSongCentre).result.current).toBeNull();
  });
});
