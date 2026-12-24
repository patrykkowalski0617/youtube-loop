import { useEffect } from "react";

import { TagChip } from "@/components/TagChip";
import { hasTagName } from "@/core";
import { usePlayerStore, useTranslation } from "@/hooks";
import { keepFilterTagsWithin, toggleFilterTag, useDrawerStore } from "@/store";
import { DRAWER_TAGS_ID } from "../../helpers";

export function TagFilter() {
  const t = useTranslation();
  const tags = usePlayerStore((s) => s.tags);
  const selected = useDrawerStore((s) => s.tags);
  useEffect(() => {
    keepFilterTagsWithin(tags);
  }, [tags]);
  return (
    <div id={DRAWER_TAGS_ID} className="ytloop-tag-filter">
      {tags.length ? (
        tags.map((tag) => (
          <TagChip
            key={tag.name}
            hue={tag.hue}
            selected={hasTagName(selected, tag.name)}
            title={t.tags.filterBy(tag.name)}
            onToggle={() => {
              toggleFilterTag(tag.name);
            }}
          >
            <span className="ytloop-tag-name">{tag.name}</span>
          </TagChip>
        ))
      ) : (
        <span className="ytloop-tag-empty">{t.tags.none}</span>
      )}
    </div>
  );
}
