import { TRASH_SVG } from "@/components/ui";
import { normalizeTagNames, type PlayedSummary, type SavedEntry } from "@/core";
import { usePlayerStore, useTranslation } from "@/hooks";
import { playedText } from "@/i18n";
import { loadEntry, removeSaved } from "@/player";
import { saveInBackground } from "@/storage";
import { scheduleRemoval, setDrawerOpen, usePendingRemoval } from "@/store";
import { thumbnailUrl } from "@/youtube";

import { SavedNotes } from "./elements/SavedNotes";
import { SavedTags } from "./elements/SavedTags";
import { UndoRow } from "./elements/UndoRow";

const ITEM_CLASS = "ytloop-saved-item";
const CURRENT_ITEM_CLASS = `${ITEM_CLASS} current`;
const PENDING_SUFFIX = " pending";
const TRASH_ICON = { __html: TRASH_SVG };

const closeWhenApplied = (applied: boolean): void => {
  if (applied) setDrawerOpen(false);
};

interface SavedCardProps {
  entry: SavedEntry;
  played: PlayedSummary;
  onRemoved: (videoId: string) => void;
}

export function SavedCard({ entry, played, onRemoved }: SavedCardProps) {
  const t = useTranslation();
  const current = usePlayerStore((s) => s.videoId === entry.videoId);
  const left = usePendingRemoval(entry.videoId);
  const itemClass = current ? CURRENT_ITEM_CLASS : ITEM_CLASS;
  if (left != null)
    return (
      <li className={itemClass + PENDING_SUFFIX}>
        <UndoRow videoId={entry.videoId} left={left} />
      </li>
    );
  const open = (): void => {
    void loadEntry(entry).then(closeWhenApplied);
  };
  return (
    <li className={itemClass}>
      <div className="ytloop-saved-main" onClick={open}>
        <div className="ytloop-saved-title">{entry.title || entry.videoId}</div>
        <SavedTags videoId={entry.videoId} names={normalizeTagNames(entry.tags)} />
        <SavedNotes entry={entry} onApplied={closeWhenApplied} />
        <div className="ytloop-saved-stat">{playedText(played)}</div>
      </div>
      <img
        className="ytloop-saved-thumb"
        src={thumbnailUrl(entry.videoId)}
        alt=""
        loading="lazy"
        onClick={open}
      />
      <button
        className="ytloop-saved-del"
        title={t.drawer.remove}
        aria-label={t.drawer.remove}
        onClick={(e) => {
          e.stopPropagation();
          scheduleRemoval(entry.videoId, (expired) => {
            onRemoved(expired);
            saveInBackground(removeSaved(expired));
          });
        }}
        dangerouslySetInnerHTML={TRASH_ICON}
      />
    </li>
  );
}
