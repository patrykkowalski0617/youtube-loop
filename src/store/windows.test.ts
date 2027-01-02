import { afterEach, describe, expect, it } from "vitest";

import {
  autoOpenWindows,
  mountWindows,
  resetWindows,
  setWindowsShown,
  showWindows,
  unmountWindows,
  windowsState,
} from "./windows";

const VIDEO_ID = "video";
const OTHER_ID = "other";

afterEach(() => {
  resetWindows();
});

describe("panel state", () => {
  it("mounts hidden, once", () => {
    mountWindows();
    setWindowsShown(true);
    mountWindows();
    expect(windowsState()).toMatchObject({ mounted: true, visible: true });
  });

  it("remembers whether the panel shows", () => {
    mountWindows();
    setWindowsShown(true);
    expect(windowsState().visible).toBe(true);
    setWindowsShown(false);
    expect(windowsState().visible).toBe(false);
  });

  it("cannot show a panel that is not mounted", () => {
    setWindowsShown(true);
    expect(windowsState().visible).toBe(false);
  });

  it("hides the panel when it unmounts", () => {
    mountWindows();
    setWindowsShown(true);
    unmountWindows();
    expect(windowsState()).toMatchObject({ mounted: false, visible: false });
  });
});

describe("showWindows", () => {
  it("mounts the panel and shows it", () => {
    showWindows();
    expect(windowsState()).toMatchObject({ mounted: true, visible: true });
  });

  it("asks for a flash every time", () => {
    showWindows();
    showWindows();
    expect(windowsState().flashes).toBe(2);
  });
});

describe("autoOpenWindows", () => {
  it("shows the panel on a video that has fragments and hides it on one without", () => {
    mountWindows();
    autoOpenWindows(VIDEO_ID, true);
    expect(windowsState().visible).toBe(true);
    autoOpenWindows(OTHER_ID, false);
    expect(windowsState().visible).toBe(false);
  });

  it("leaves a manual close alone while the same video stays open", () => {
    mountWindows();
    autoOpenWindows(VIDEO_ID, true);
    setWindowsShown(false);
    autoOpenWindows(VIDEO_ID, true);
    expect(windowsState().visible).toBe(false);
  });

  it("decides again for a panel that was mounted anew", () => {
    mountWindows();
    autoOpenWindows(VIDEO_ID, true);
    setWindowsShown(false);
    unmountWindows();
    mountWindows();
    autoOpenWindows(VIDEO_ID, true);
    expect(windowsState().visible).toBe(true);
  });
});
