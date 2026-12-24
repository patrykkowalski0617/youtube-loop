import { assignLanes, laneCount, type LanePlacement, PERCENT } from "../core";
import { playerState, runtime } from "../player";
import { getPlayerElement, PROGRESS_BAR_SELECTOR } from "../youtube";

import { buildSelectionDock } from "./fragmentGestures";
import {
  clearSelection,
  draftOf,
  isSelected,
  keepSelectionWithin,
  selectedIds,
  setHovered,
  watchSelection,
} from "./fragmentState";
import { closeNoteEditors, isEditorOpenIn } from "./noteEditor";
import { buildBar, markBars } from "./timelineBar";

const TIMELINE_ID = "ytloop-timeline";
const DOCK_CLASS = "ytloop-timeline-dock";
const LANES_PROPERTY = "--ytloop-lanes";

let renderedSignature = "";

const getStrip = (): HTMLElement | null => document.getElementById(TIMELINE_ID);

function ensureStrip(player: HTMLElement): HTMLElement {
  const existing = getStrip();
  if (existing?.parentElement === player) return existing;
  existing?.remove();
  const strip = document.createElement("div");
  strip.id = TIMELINE_ID;
  player.appendChild(strip);
  return strip;
}

function signatureOf(placements: LanePlacement[], duration: number): string {
  const { start, end } = playerState().settings;
  const bars = placements
    .map(
      (p) =>
        `${p.fragment.id}:${p.lane}:${p.fragment.start}:${p.fragment.end}:${p.fragment.comment}:${String(isSelected(p.fragment.id))}:${String(draftOf(p.fragment.id))}`,
    )
    .join("|");
  return `${duration}#${String(start)}#${String(end)}#${bars}`;
}

function rerender(): void {
  renderedSignature = "";
  updateTimeline();
}

function selectionDock(duration: number): HTMLElement | null {
  const dock = buildSelectionDock(DOCK_CLASS);
  if (!dock) return null;
  const ids = selectedIds();
  const selected = playerState().settings.fragments.filter((f) => ids.includes(f.id));
  const earliest = Math.min(...selected.map((f) => f.start));
  dock.style.left = `${(earliest / duration) * PERCENT}%`;
  return dock;
}

function position(strip: HTMLElement, player: HTMLElement): void {
  const bar = document.querySelector(PROGRESS_BAR_SELECTOR);
  if (!bar) return;
  const barRect = bar.getBoundingClientRect();
  if (barRect.width === 0) return;
  const playerRect = player.getBoundingClientRect();
  strip.style.left = `${barRect.left - playerRect.left}px`;
  strip.style.width = `${barRect.width}px`;
  strip.style.bottom = `${playerRect.bottom - barRect.top}px`;
}

export function updateTimeline(): void {
  const player = getPlayerElement();
  const duration = runtime.video?.duration;
  const { fragments } = playerState().settings;
  if (!player || !duration || !Number.isFinite(duration) || !fragments.length) {
    removeTimeline();
    return;
  }
  keepSelectionWithin(fragments);
  const strip = ensureStrip(player);
  if (isEditorOpenIn(strip)) {
    position(strip, player);
    return;
  }
  const placements = assignLanes(fragments);
  const signature = signatureOf(placements, duration);
  if (signature !== renderedSignature) {
    renderedSignature = signature;
    strip.innerHTML = "";
    strip.style.setProperty(LANES_PROPERTY, String(laneCount(placements)));
    for (const placement of placements) strip.appendChild(buildBar(placement, duration, rerender));
    const dock = selectionDock(duration);
    if (dock) strip.appendChild(dock);
  }
  markBars(strip);
  position(strip, player);
}

export function removeTimeline(): void {
  closeNoteEditors();
  clearSelection();
  setHovered(null);
  getStrip()?.remove();
  renderedSignature = "";
}

watchSelection(updateTimeline);
