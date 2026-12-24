import { describe, expect, it } from "vitest";

import { claimAutoOpen, notePanelMounted, panelState, setPanelShown } from "./panel";

const VIDEO_ID = "video";
const OTHER_ID = "other";

describe("panel state", () => {
  it("remembers whether the panel shows", () => {
    setPanelShown(true);
    expect(panelState().visible).toBe(true);
    setPanelShown(false);
    expect(panelState().visible).toBe(false);
  });

  it("lets auto-open decide once per video and per mounted panel", () => {
    notePanelMounted();
    expect(claimAutoOpen(VIDEO_ID)).toBe(true);
    expect(claimAutoOpen(VIDEO_ID)).toBe(false);
    expect(claimAutoOpen(OTHER_ID)).toBe(true);
    notePanelMounted();
    expect(claimAutoOpen(OTHER_ID)).toBe(true);
  });
});
