import { formatTimePrecise, type Fragment } from "../core";
import { t } from "../i18n";
import { isCurrentFragment, playerState, removeFragment } from "../player";
import { draftOf, isSelected, watchSelection } from "../store";

import {
  byId,
  el,
  FRAGMENT_ASIDE_ID,
  FRAGMENT_COUNT_ID,
  FRAGMENT_DOCK_ID,
  FRAGMENT_LIST_ID,
} from "./dom";
import { bindFragmentGestures, buildSelectionDock } from "./fragmentGestures";
import { bindFragmentHover, markHovered } from "./fragmentHover";
import { TRASH_SVG } from "./icons";
import { isEditorOpenIn } from "./noteEditor";
import { placeAside } from "./panelAside";

const ROW_CLASS = "ytloop-fragment-row";
const LOAD_CLASS = "ytloop-fragment-load";
const RANGE_CLASS = "ytloop-fragment-range";
const NOTE_CLASS = "ytloop-fragment-note";
const REMOVE_CLASS = "ytloop-fragment-remove";
const CURRENT_CLASS = "current";
const SELECTED_CLASS = "selected";
const BEING_EDITED_CLASS = "being-edited";
const DOCK_CLASS = "ytloop-aside-dock";
const EMPTY_CLASS = "ytloop-empty";

let stopWatching: (() => void) | null = null;
let renderedSignature: string | null = null;

const signatureOf = (fragments: Fragment[]): string =>
  fragments
    .map((f) => `${f.id}:${f.start}:${f.end}:${f.comment}:${String(draftOf(f.id))}`)
    .join("|");

function markRow(row: HTMLElement, fragment: Fragment): void {
  row.classList.toggle(CURRENT_CLASS, isCurrentFragment(fragment));
  row.classList.toggle(SELECTED_CLASS, isSelected(fragment.id));
  row.classList.toggle(BEING_EDITED_CLASS, draftOf(fragment.id) !== null);
  markHovered(row, fragment.id);
}

function fragmentRow(fragment: Fragment, refresh: () => void): HTMLElement {
  const row = el("li", ROW_CLASS);
  row.dataset.id = fragment.id;
  markRow(row, fragment);
  bindFragmentHover(row, fragment.id);
  const load = el("div", LOAD_CLASS);
  load.role = "button";
  load.tabIndex = 0;
  load.append(
    el(
      "span",
      RANGE_CLASS,
      t.fragments.range(formatTimePrecise(fragment.start), formatTimePrecise(fragment.end)),
    ),
    el("span", NOTE_CLASS, draftOf(fragment.id) ?? fragment.comment),
  );
  bindFragmentGestures(load, fragment, refresh);
  const remove = el("button", REMOVE_CLASS);
  remove.innerHTML = TRASH_SVG;
  remove.title = t.fragments.remove;
  remove.addEventListener("click", () => {
    removeFragment(fragment.id);
  });
  row.append(load, remove);
  return row;
}

function renderRows(list: HTMLElement, fragments: Fragment[], refresh: () => void): void {
  const signature = signatureOf(fragments);
  if (signature === renderedSignature) {
    for (const row of list.querySelectorAll<HTMLElement>(`.${ROW_CLASS}`)) {
      const fragment = fragments.find((f) => f.id === row.dataset.id);
      if (fragment) markRow(row, fragment);
    }
    return;
  }
  renderedSignature = signature;
  list.replaceChildren(
    ...(fragments.length
      ? fragments.map((f) => fragmentRow(f, refresh))
      : [el("li", EMPTY_CLASS, t.fragments.empty)]),
  );
}

export function syncFragmentList(panel: HTMLElement): void {
  const { fragments } = playerState().settings;
  byId(panel, FRAGMENT_COUNT_ID).textContent = String(fragments.length);
  const aside = byId(panel, FRAGMENT_ASIDE_ID);
  if (isEditorOpenIn(aside)) return;
  const refresh = (): void => {
    renderedSignature = null;
    syncFragmentList(panel);
  };
  const dock = buildSelectionDock(DOCK_CLASS);
  byId(panel, FRAGMENT_DOCK_ID).replaceChildren(...(dock ? [dock] : []));
  renderRows(byId(panel, FRAGMENT_LIST_ID), fragments, refresh);
  placeAside(panel);
}

export function wireFragmentList(panel: HTMLElement): void {
  unwireFragmentList();
  stopWatching = watchSelection(() => {
    syncFragmentList(panel);
  });
}

export function unwireFragmentList(): void {
  renderedSignature = null;
  stopWatching?.();
  stopWatching = null;
}
