import { useLayoutEffect, useRef, useState } from "react";

import { tagHue } from "@/components/TagChip";
import { suggestTags, TAG_NAME_MAX } from "@/core";
import { useKeyShield, usePlayerStore, useTranslation } from "@/hooks";
import { addTagTo } from "@/player";
import { saveInBackground } from "@/storage";

const ENTER_KEY = "Enter";
const ESCAPE_KEY = "Escape";

interface TagEditorProps {
  videoId: string;
  names: string[];
  onDone: () => void;
}

export function TagEditor({ videoId, names, onDone }: TagEditorProps) {
  const t = useTranslation();
  const known = usePlayerStore((s) => s.tags);
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const closedRef = useRef(false);
  const close = (commit: boolean, name?: string): void => {
    if (closedRef.current) return;
    closedRef.current = true;
    if (commit) saveInBackground(addTagTo(videoId, names, name ?? inputRef.current?.value ?? ""));
    onDone();
  };
  useKeyShield(inputRef, (e) => {
    if (e.key === ENTER_KEY) close(true);
    if (e.key === ESCAPE_KEY) close(false);
  });
  useLayoutEffect(() => {
    inputRef.current?.focus();
  }, []);
  const matches = suggestTags(known, query, names);
  return (
    <span className="ytloop-tag-editor">
      <input
        ref={inputRef}
        className="ytloop-tag-input"
        type="text"
        maxLength={TAG_NAME_MAX}
        placeholder={t.tags.placeholder}
        value={query}
        onChange={(e) => {
          setQuery(e.target.value);
        }}
        onBlur={() => {
          close(true);
        }}
      />
      <div className="ytloop-tag-options ytloop-scroll" hidden={!matches.length}>
        {matches.map((tag) => (
          <button
            key={tag.name}
            className="ytloop-tag-option"
            onMouseDown={(e) => {
              e.preventDefault();
              close(true, tag.name);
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
