import { useState } from "react";

import { tagHue } from "@/components/TagChip";
import { suggestTags, TAG_NAME_MAX } from "@/core";
import { usePlayerStore, useTranslation } from "@/hooks";
import { addTagTo } from "@/player";
import { saveInBackground } from "@/storage";
import { useInlineField } from "../../hooks";

interface TagEditorProps {
  videoId: string;
  names: string[];
  onDone: () => void;
}

export function TagEditor({ videoId, names, onDone }: TagEditorProps) {
  const t = useTranslation();
  const known = usePlayerStore((s) => s.tags);
  const [query, setQuery] = useState("");
  const { field, save, saveTyped } = useInlineField((name) => {
    saveInBackground(addTagTo(videoId, names, name));
  }, onDone);
  const matches = suggestTags(known, query, names);
  return (
    <span className="ytloop-tag-editor">
      <input
        ref={field}
        className="ytloop-tag-input"
        type="text"
        maxLength={TAG_NAME_MAX}
        placeholder={t.tags.placeholder}
        value={query}
        onChange={(e) => {
          setQuery(e.target.value);
        }}
        onBlur={saveTyped}
      />
      <div className="ytloop-tag-options ytloop-scroll" hidden={!matches.length}>
        {matches.map((tag) => (
          <button
            key={tag.name}
            className="ytloop-tag-option"
            onMouseDown={(e) => {
              e.preventDefault();
              save(tag.name);
            }}
          >
            <span className="ytloop-tag-swatch" style={tagHue(tag.hue)} />
            <span>{tag.name}</span>
          </button>
        ))}
      </div>
    </span>
  );
}
