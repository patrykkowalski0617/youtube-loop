// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { cleanup, render, screen } from "@testing-library/react";

import { heardChordState } from "@/components/PackageSurface";
import { type BeatGrid, defaultVideoSettings, HEARING_VERSION, withDetectedPoints } from "@/core";
import { en } from "@/i18n/en";
import { setPlayerState } from "@/player";
import { installChromeMock, uninstallChromeMock } from "@/testing/chromeMock";

import { TestPanel } from "./TestPanel";

const points = withDetectedPoints(
  [],
  [{ time: 0, state: heardChordState({ root: 0, family: "major", seventh: "none" }, 0) }],
);

function showSongHeardBy(version: number): void {
  const grid: BeatGrid = { beats: [0], downbeats: [0], heard: { version, phrase: 0, rows: [] } };
  setPlayerState({ settings: { ...defaultVideoSettings(), grid, points } });
  render(<TestPanel />);
}

describe("TestPanel", () => {
  beforeEach(() => {
    installChromeMock();
  });

  afterEach(() => {
    cleanup();
    uninstallChromeMock();
  });

  it("tells that the chords come from an older recognition", () => {
    showSongHeardBy(HEARING_VERSION - 1);
    expect(screen.queryByText(en.testing.stale)).not.toBeNull();
  });

  it("stays away while the chords are up to date", () => {
    showSongHeardBy(HEARING_VERSION);
    expect(screen.queryByRole("complementary")).toBeNull();
  });
});
