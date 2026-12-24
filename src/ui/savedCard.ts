import {
  formatTime,
  type Fragment,
  fragmentNotes,
  normalizeTagNames,
  type PlayedSummary,
  SAVED_NOTES_LIMIT,
  type SavedEntry,
} from "../core";
import { t } from "../i18n";
import { loadEntry, loadEntryFragment, playerState } from "../player";
import { isPendingRemoval } from "../store";
import { thumbnailUrl } from "../youtube";

import { el } from "./dom";
import { savedTagsRow } from "./savedTags";
import { startRemoval, undoRow } from "./savedUndo";
import { setSideDrawerOpen } from "./sideDrawer";
import { stampText } from "./statsFormat";

const CURRENT_CLASS = "current";
const PENDING_CLASS = "pending";
const LAZY_LOADING = "lazy";

function closeWhenApplied(applied: boolean): void {
  if (applied) setSideDrawerOpen(false);
}

function noteButton(e: SavedEntry, note: Fragment): HTMLElement {
  const button = el("button", "ytloop-saved-note", note.comment);
  button.title = t.drawer.loopNote;
  button.addEventListener("click", (ev) => {
    ev.stopPropagation();
    void loadEntryFragment(e, note).then(closeWhenApplied);
  });
  return button;
}

function notesRow(e: SavedEntry): HTMLElement | null {
  const { notes, hidden } = fragmentNotes(e.fragments, SAVED_NOTES_LIMIT);
  if (!notes.length) return null;
  const row = el("div", "ytloop-saved-notes");
  for (const note of notes) row.appendChild(noteButton(e, note));
  if (hidden) row.appendChild(el("span", "ytloop-saved-note-more", t.drawer.moreNotes(hidden)));
  return row;
}

function playedText(played: PlayedSummary): string {
  if (!(played.seconds > 0)) return t.drawer.neverPlayed;
  const time = t.drawer.played(formatTime(played.seconds));
  if (!(played.lastPlayedAt > 0)) return time;
  return `${time} - ${t.stats.lastPlayed(stampText(played.lastPlayedAt))}`;
}

function thumbnail(e: SavedEntry): HTMLImageElement {
  const img = el("img", "ytloop-saved-thumb");
  img.src = thumbnailUrl(e.videoId);
  img.alt = "";
  img.loading = LAZY_LOADING;
  return img;
}

function card(e: SavedEntry): HTMLElement {
  const li = el("li", "ytloop-saved-item");
  if (e.videoId === playerState().videoId) li.classList.add(CURRENT_CLASS);
  return li;
}

function pendingCard(e: SavedEntry, played: PlayedSummary): HTMLElement {
  const li = card(e);
  li.classList.add(PENDING_CLASS);
  li.appendChild(
    undoRow(e.videoId, () => {
      li.replaceWith(savedCard(e, played));
    }),
  );
  return li;
}

function entryCard(e: SavedEntry, played: PlayedSummary): HTMLElement {
  const li = card(e);

  const main = el("div", "ytloop-saved-main");
  main.appendChild(el("div", "ytloop-saved-title", e.title || e.videoId));
  main.appendChild(savedTagsRow(e.videoId, normalizeTagNames(e.tags)));
  const notes = notesRow(e);
  if (notes) main.appendChild(notes);
  main.appendChild(el("div", "ytloop-saved-stat", playedText(played)));
  const open = (): void => {
    void loadEntry(e).then(closeWhenApplied);
  };
  main.addEventListener("click", open);
  const thumb = thumbnail(e);
  thumb.addEventListener("click", open);

  const del = el("button", "ytloop-saved-del", t.common.close);
  del.title = t.drawer.remove;
  del.addEventListener("click", (ev) => {
    ev.stopPropagation();
    startRemoval(e.videoId);
    li.replaceWith(pendingCard(e, played));
  });

  li.append(main, thumb, del);
  return li;
}

export function savedCard(e: SavedEntry, played: PlayedSummary): HTMLElement {
  return isPendingRemoval(e.videoId) ? pendingCard(e, played) : entryCard(e, played);
}
