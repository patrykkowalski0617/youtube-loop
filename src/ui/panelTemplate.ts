import { SPEED_MODES } from "../core";
import { t } from "../i18n";

import { LOOP_SVG, PANEL_ID } from "./dom";
import { PLAY_FROM_START_SVG, PLAY_SVG } from "./icons";
import { markLanguage } from "./language";
import { SEGMENTED_CLASS, SEGMENTED_OPTION_CLASS } from "./segmented";
import { extensionVersion } from "./version";

export const ids = {
  drag: "ytloop-drag",
  enable: "ytloop-enable",
  close: "ytloop-close",
  start: "ytloop-start",
  setStart: "ytloop-set-start",
  end: "ytloop-end",
  setEnd: "ytloop-set-end",
  tail: "ytloop-tail",
  constFields: "ytloop-const-fields",
  constSpeed: "ytloop-const-speed",
  speedFields: "ytloop-speed-fields",
  speedStart: "ytloop-speed-start",
  speedTarget: "ytloop-speed-target",
  speedStep: "ytloop-speed-step",
  play: "ytloop-play",
  fromStart: "ytloop-from-start",
  fragAdd: "ytloop-frag-add",
  fragAside: "ytloop-frag-aside",
  fragCount: "ytloop-frag-count",
  history: "ytloop-head-history",
  fragDock: "ytloop-frag-dock",
  fragList: "ytloop-frag-list",
} as const;

export const MODE_RADIO_NAME = "ytloop-speed-mode";
export const modeRadioId = (mode: string): string => `ytloop-mode-${mode}`;

type MarkEdge = "start" | "end";

const readout = (edge: MarkEdge, label: string, inputId: string, buttonId: string): string => `
  <div class="ytloop-mark ytloop-mark-${edge}">
    <input type="text" id="${inputId}" class="ytloop-readout" placeholder="${t.panel.timePlaceholder}" aria-label="${label}" title="${label}" autocomplete="off" spellcheck="false">
    <button id="${buttonId}" class="ytloop-now" title="${t.panel.setToCurrentTime(label)}">${t.panel.now}</button>
  </div>`;

const numberField = (label: string, inputId: string): string => `
  <label class="ytloop-field">
    <span>${label}</span>
    <input type="text" id="${inputId}" autocomplete="off" inputmode="decimal" spellcheck="false">
  </label>`;

const modeOption = (mode: string, label: string): string => `
  <label class="${SEGMENTED_OPTION_CLASS}">
    <input type="radio" name="${MODE_RADIO_NAME}" id="${modeRadioId(mode)}" value="${mode}">
    <span>${label}</span>
  </label>`;

const transportButton = (id: string, label: string, icon: string, extraClass = ""): string => `
  <button id="${id}" class="ytloop-transport-btn ${extraClass}" title="${label}" aria-label="${label}">${icon}</button>`;

const panelMarkup = (): string => {
  const p = t.panel;
  return `
  <header class="ytloop-head" id="${ids.drag}">
    <span class="ytloop-brand">${p.title}<small class="ytloop-version">${p.version(extensionVersion())}</small></span>
    <div id="${ids.history}" class="ytloop-head-history"></div>
    <button id="${ids.close}" class="ytloop-icon-btn" title="${p.hidePanel}">${t.common.close}</button>
  </header>

  <section class="ytloop-section ytloop-stopwatch">
    <div class="ytloop-marks">
      ${readout("start", p.start, ids.start, ids.setStart)}
      ${readout("end", p.end, ids.end, ids.setEnd)}
    </div>
    <button id="${ids.fragAdd}" class="ytloop-lap" title="${t.fragments.addTitle}" aria-label="${t.fragments.addTitle}">${t.fragments.add}</button>
  </section>

  <section class="ytloop-section ytloop-tempo">
    <div class="${SEGMENTED_CLASS}">
      ${SPEED_MODES.map((mode) => modeOption(mode, p.speedMode[mode])).join("")}
    </div>
    <div class="ytloop-fields">
      <div class="ytloop-mode-group" id="${ids.constFields}">
        ${numberField(p.speed, ids.constSpeed)}
      </div>
      <div class="ytloop-mode-group" id="${ids.speedFields}">
        ${numberField(p.startSpeed, ids.speedStart)}
        ${numberField(p.targetSpeed, ids.speedTarget)}
        ${numberField(p.step, ids.speedStep)}
      </div>
      ${numberField(p.gap, ids.tail)}
    </div>
  </section>

  <section class="ytloop-section ytloop-transport">
    ${transportButton(ids.play, p.play, PLAY_SVG)}
    ${transportButton(ids.fromStart, p.playFromBeginning, PLAY_FROM_START_SVG)}
    ${transportButton(ids.enable, p.enable, LOOP_SVG, "ytloop-loop-toggle")}
  </section>

  <aside id="${ids.fragAside}" class="ytloop-section ytloop-aside">
    <div class="ytloop-aside-head">
      <span class="ytloop-aside-title">${t.fragments.heading}<span id="${ids.fragCount}" class="ytloop-aside-count"></span></span>
    </div>
    <ul id="${ids.fragList}" class="ytloop-fragment-list"></ul>
    <div id="${ids.fragDock}" class="ytloop-aside-dock-slot"></div>
  </aside>`;
};

export function buildPanel(): HTMLDivElement {
  const panel = document.createElement("div");
  panel.id = PANEL_ID;
  markLanguage(panel);
  panel.innerHTML = panelMarkup();
  return panel;
}
