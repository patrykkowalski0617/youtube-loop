import { type LanePlacement, PERCENT } from "../core";
import { isCurrentFragment } from "../player";

import { el } from "./dom";
import { bindFragmentGestures } from "./fragmentGestures";
import { draftOf, isSelected } from "./fragmentState";

const BAR_CLASS = "ytloop-timeline-bar";
const CURRENT_CLASS = "current";
const SELECTED_CLASS = "selected";
const BEING_EDITED_CLASS = "being-edited";
const LABEL_CLASS = "ytloop-timeline-label";
const LANE_PROPERTY = "--ytloop-lane";

export function buildBar(
  placement: LanePlacement,
  duration: number,
  refresh: () => void,
): HTMLElement {
  const { fragment, lane } = placement;
  const bar = el("div", BAR_CLASS);
  bar.role = "button";
  bar.tabIndex = 0;
  bar.style.left = `${(fragment.start / duration) * PERCENT}%`;
  bar.style.width = `${((fragment.end - fragment.start) / duration) * PERCENT}%`;
  bar.style.setProperty(LANE_PROPERTY, String(lane));
  if (isCurrentFragment(fragment)) bar.classList.add(CURRENT_CLASS);
  if (isSelected(fragment.id)) bar.classList.add(SELECTED_CLASS);
  const draft = draftOf(fragment.id);
  if (draft !== null) bar.classList.add(BEING_EDITED_CLASS);
  bar.appendChild(el("span", LABEL_CLASS, draft ?? fragment.comment));
  bindFragmentGestures(bar, fragment, refresh);
  return bar;
}
