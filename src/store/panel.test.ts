import { afterEach, describe, expect, it } from "vitest";

import {
  autoOpenPanel,
  mountPanel,
  panelState,
  resetPanel,
  setPanelShown,
  togglePanel,
  unmountPanel,
} from "./panel";

const VIDEO_ID = "video";
const OTHER_ID = "other";

afterEach(() => {
  resetPanel();
});

describe("panel state", () => {
  it("mounts hidden, once", () => {
    mountPanel();
    setPanelShown(true);
    mountPanel();
    expect(panelState()).toMatchObject({ mounted: true, visible: true });
  });

  it("remembers whether the panel shows", () => {
    mountPanel();
    setPanelShown(true);
    expect(panelState().visible).toBe(true);
    setPanelShown(false);
    expect(panelState().visible).toBe(false);
  });

  it("cannot show a panel that is not mounted", () => {
    setPanelShown(true);
    expect(panelState().visible).toBe(false);
  });

  it("hides the panel when it unmounts", () => {
    mountPanel();
    setPanelShown(true);
    unmountPanel();
    expect(panelState()).toMatchObject({ mounted: false, visible: false });
  });
});

describe("togglePanel", () => {
  it("mounts the panel and shows it, then hides it", () => {
    togglePanel();
    expect(panelState()).toMatchObject({ mounted: true, visible: true });
    togglePanel();
    expect(panelState().visible).toBe(false);
  });

  it("asks for a flash only when it shows the panel", () => {
    togglePanel();
    expect(panelState().flashes).toBe(1);
    togglePanel();
    expect(panelState().flashes).toBe(1);
    togglePanel();
    expect(panelState().flashes).toBe(2);
  });
});

describe("autoOpenPanel", () => {
  it("shows the panel on a video that has fragments and hides it on one without", () => {
    mountPanel();
    autoOpenPanel(VIDEO_ID, true);
    expect(panelState().visible).toBe(true);
    autoOpenPanel(OTHER_ID, false);
    expect(panelState().visible).toBe(false);
  });

  it("leaves a manual close alone while the same video stays open", () => {
    mountPanel();
    autoOpenPanel(VIDEO_ID, true);
    setPanelShown(false);
    autoOpenPanel(VIDEO_ID, true);
    expect(panelState().visible).toBe(false);
  });

  it("decides again for a panel that was mounted anew", () => {
    mountPanel();
    autoOpenPanel(VIDEO_ID, true);
    setPanelShown(false);
    unmountPanel();
    mountPanel();
    autoOpenPanel(VIDEO_ID, true);
    expect(panelState().visible).toBe(true);
  });
});
