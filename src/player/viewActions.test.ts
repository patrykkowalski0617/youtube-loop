import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { defaultGlobalSettings, normalizeInstrumentOrder, normalizeView } from "../core";
import { installChromeMock, uninstallChromeMock } from "../testing/chromeMock";
import { flushAsync } from "../testing/flush";

import { playerState, setPlayerState } from "./store";
import { swapInstruments, toggleViewItem } from "./viewActions";
import { toggleWindow } from "./windowToggle";

describe("choosing what is on screen", () => {
  beforeEach(() => {
    installChromeMock();
    setPlayerState({ global: defaultGlobalSettings() });
  });

  afterEach(async () => {
    await flushAsync();
    uninstallChromeMock();
  });

  it("reads the choice of instruments stored by the older setting", () => {
    expect(normalizeView(undefined, ["piano"])).toEqual(["piano", "chord"]);
    expect(normalizeView(["chord"])).toEqual(["fretboard", "piano", "chord"]);
    expect(normalizeInstrumentOrder(["piano"])).toEqual(["piano", "fretboard"]);
  });

  it("switches off a minimized instrument without bringing it up", () => {
    toggleWindow("piano");
    toggleWindow("piano");
    expect(playerState().global.windows.piano.mode).toBe("minimized");

    toggleViewItem("piano");

    expect(playerState().global.view).toEqual(["fretboard", "chord"]);
    expect(playerState().global.windows.piano.mode).toBe("closed");
  });

  it("shows at once what is switched on", () => {
    toggleViewItem("piano");
    toggleViewItem("piano");

    expect(playerState().global.view).toEqual(["fretboard", "piano", "chord"]);
    expect(playerState().global.windows.piano.mode).toBe("open");
  });

  it("stands the other instrument in when the only one is switched off", () => {
    toggleViewItem("piano");
    toggleViewItem("fretboard");

    expect(playerState().global.view).toEqual(["piano", "chord"]);
    expect(playerState().global.windows.piano.mode).toBe("open");
    expect(playerState().global.windows.fretboard.mode).toBe("closed");

    toggleViewItem("piano");
    expect(playerState().global.view).toEqual(["fretboard", "chord"]);
    expect(playerState().global.windows.fretboard.mode).toBe("open");
  });

  it("puts the instrument switched on last underneath, and swaps on demand", () => {
    toggleWindow("piano");
    expect(playerState().global.instrumentOrder).toEqual(["fretboard", "piano"]);

    swapInstruments();
    expect(playerState().global.instrumentOrder).toEqual(["piano", "fretboard"]);

    toggleViewItem("piano");
    toggleViewItem("piano");
    expect(playerState().global.instrumentOrder).toEqual(["fretboard", "piano"]);
  });
});
