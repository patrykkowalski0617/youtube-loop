import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { defaultGlobalSettings, type WindowId } from "../core";
import { windowsState } from "../store";
import { installChromeMock, uninstallChromeMock } from "../testing/chromeMock";
import { flushAsync } from "../testing/flush";

import { playerState, setPlayerState } from "./store";
import {
  activateExtension,
  minimizeAllWindows,
  restoreWindows,
  toggleWindow,
} from "./windowToggle";

const modeOf = (id: WindowId) => playerState().global.windows[id].mode;

beforeEach(() => {
  installChromeMock();
  setPlayerState({ global: defaultGlobalSettings() });
  activateExtension();
});

afterEach(async () => {
  await flushAsync();
  uninstallChromeMock();
});

describe("windows", () => {
  it("opens a window and minimizes it the second time", () => {
    toggleWindow("tempo");
    expect(modeOf("tempo")).toBe("open");
    expect(windowsState().visible).toBe(true);
    toggleWindow("tempo");
    expect(modeOf("tempo")).toBe("minimized");
  });

  it("sweeps away what is open and brings back exactly that", () => {
    toggleWindow("tempo");
    toggleWindow("piano");
    toggleWindow("piano");
    minimizeAllWindows();
    expect([modeOf("tempo"), modeOf("fretboard"), modeOf("fragments")]).toEqual([
      "minimized",
      "minimized",
      "minimized",
    ]);
    restoreWindows();
    expect([modeOf("tempo"), modeOf("fretboard"), modeOf("fragments")]).toEqual([
      "open",
      "open",
      "open",
    ]);
    expect(modeOf("piano")).toBe("minimized");
  });
});
