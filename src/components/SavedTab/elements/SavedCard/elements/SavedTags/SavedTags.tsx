import { useState } from "react";

import { TagChip } from "@/components/TagChip";
import { TRASH_SVG } from "@/components/ui";
import { findTag } from "@/core";
import { usePlayerStore, useTranslation } from "@/hooks";
import { removeTagFrom } from "@/player";
import { saveInBackground } from "@/storage";

import { RenameField } from "./elements/RenameField";
import { TagEditor } from "./elements/TagEditor";

const UNKNOWN_HUE = 0;
const TRASH_ICON = { __html: TRASH_SVG };

interface SavedTagsProps {
  videoId: string;
  names: string[];
}

export function SavedTags({ videoId, names }: SavedTagsProps) {
  const t = useTranslation();
  const known = usePlayerStore((s) => s.tags);
  const [adding, setAdding] = useState(false);
  const [renaming, setRenaming] = useState<string | null>(null);
  return (
    <div
      className="ytloop-saved-tags"
      onClick={(e) => {
        e.stopPropagation();
      }}
    >
      {names.map((name) => (
        <TagChip key={name} hue={findTag(known, name)?.hue ?? UNKNOWN_HUE}>
          {renaming === name ? (
            <RenameField
              name={name}
              onDone={() => {
                setRenaming(null);
              }}
            />
          ) : (
            <span
              className="ytloop-tag-name"
              title={t.tags.edit(name)}
              onClick={() => {
                setRenaming(name);
              }}
            >
              {name}
            </span>
          )}
          <button
            className="ytloop-tag-remove"
            title={t.tags.remove(name)}
            aria-label={t.tags.remove(name)}
            onClick={(e) => {
              e.stopPropagation();
              saveInBackground(removeTagFrom(videoId, names, name));
            }}
            dangerouslySetInnerHTML={TRASH_ICON}
          />
        </TagChip>
      ))}
      {adding ? (
        <TagEditor
          videoId={videoId}
          names={names}
          onDone={() => {
            setAdding(false);
          }}
        />
      ) : (
        <button
          className="ytloop-tag ytloop-tag-add"
          title={t.tags.addTitle}
          onClick={() => {
            setAdding(true);
          }}
        >
          {t.tags.add}
        </button>
      )}
    </div>
  );
}
