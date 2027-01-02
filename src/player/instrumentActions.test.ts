import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { defaultGlobalSettings, normalizeInstruments, toggledInstrument } from "../core";
import { installChromeMock, uninstallChromeMock } from "../testing/chromeMock";
import { flushAsync } from "../testing/flush";

import { toggleInstrument } from "./instrumentActions";
import { playerState, setPlayerState } from "./store";

describe("choosing instruments", () => {
  beforeEach(() => {
    installChromeMock();
    setPlayerState({ global: defaultGlobalSettings() });
  });

  afterEach(async () => {
    await flushAsync();
    uninstallChromeMock();
  });

  it("starts with both and falls back to both when nothing usable is stored", () => {
    expect(playerState().global.instruments).toEqual(["fretboard", "piano"]);
    expect(normalizeInstruments(["tempo"])).toEqual(["fretboard", "piano"]);
    expect(normalizeInstruments(["piano"])).toEqual(["piano"]);
  });

  it("keeps the last instrument chosen", () => {
    expect(toggledInstrument(["piano"], "piano")).toEqual(["piano"]);
    expect(toggledInstrument(["piano"], "fretboard")).toEqual(["fretboard", "piano"]);
  });

  it("closes the window of a dropped instrument and stores the choice", () => {
    toggleInstrument("fretboard");
    const { instruments, lastInstrument, windows } = playerState().global;
    expect(instruments).toEqual(["piano"]);
    expect(lastInstrument).toBe("piano");
    expect(windows.fretboard.mode).toBe("closed");
  });
});
