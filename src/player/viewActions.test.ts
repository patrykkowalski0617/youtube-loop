import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { defaultGlobalSettings, normalizeInstrumentOrder, normalizeView } from "../core";
import { installChromeMock, uninstallChromeMock } from "../testing/chromeMock";
import { flushAsync } from "../testing/flush";

import { playerState, setPlayerState } from "./store";
import { shownInView, swapInstruments, toggleViewItem } from "./viewActions";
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

  it("stands the piano in for a neck that is switched off", () => {
    toggleViewItem("fretboard");

    expect(shownInView()).toEqual(["piano"]);
    expect(playerState().global.view).toEqual(["piano", "chord"]);
    expect(playerState().global.windows.fretboard.mode).toBe("closed");
  });

  it("stands the neck in for a piano that is switched off", () => {
    toggleViewItem("fretboard");
    toggleViewItem("piano");

    expect(shownInView()).toEqual(["fretboard"]);
  });

  it("puts the instrument switched on last underneath, and swaps on demand", () => {
    toggleViewItem("piano");
    expect(shownInView()).toEqual(["fretboard", "piano"]);
    expect(playerState().global.instrumentOrder).toEqual(["fretboard", "piano"]);

    swapInstruments();
    expect(playerState().global.instrumentOrder).toEqual(["piano", "fretboard"]);

    toggleWindow("fretboard");
    toggleWindow("fretboard");
    expect(playerState().global.instrumentOrder).toEqual(["piano", "fretboard"]);
  });

  it("turns the wheel on and off by itself", () => {
    toggleViewItem("chord");
    expect(shownInView()).toEqual(["fretboard", "chord"]);

    toggleViewItem("chord");
    expect(shownInView()).toEqual(["fretboard"]);
    expect(playerState().global.view).toEqual(["fretboard", "piano"]);
  });
});
