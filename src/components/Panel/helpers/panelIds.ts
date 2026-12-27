export const PANEL_ID = "ytloop-panel";
export const HISTORY_ID = "ytloop-history";
export const UNDO_ID = "ytloop-undo";
export const REDO_ID = "ytloop-redo";

export const panelIds = {
  drag: "ytloop-drag",
  history: "ytloop-head-history",
  close: "ytloop-close",
  start: "ytloop-start",
  setStart: "ytloop-set-start",
  advance: "ytloop-advance",
  end: "ytloop-end",
  setEnd: "ytloop-set-end",
  fragAdd: "ytloop-frag-add",
  constFields: "ytloop-const-fields",
  constSpeed: "ytloop-const-speed",
  speedFields: "ytloop-speed-fields",
  speedStart: "ytloop-speed-start",
  speedTarget: "ytloop-speed-target",
  speedStep: "ytloop-speed-step",
  tail: "ytloop-tail",
  play: "ytloop-play",
  fromStart: "ytloop-from-start",
  enable: "ytloop-enable",
  fragAside: "ytloop-frag-aside",
  fragCount: "ytloop-frag-count",
  fragList: "ytloop-frag-list",
  fragDock: "ytloop-frag-dock",
} as const;

export const MODE_RADIO_NAME = "ytloop-speed-mode";

export const modeRadioId = (mode: string): string => `ytloop-mode-${mode}`;
