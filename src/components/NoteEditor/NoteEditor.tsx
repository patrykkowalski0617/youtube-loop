import { type MouseEvent, type PointerEvent, useLayoutEffect, useRef } from "react";

import { useKeyShield, useTranslation } from "@/hooks";
import { setDraft, useFragmentSelection } from "@/store";

import { finishNote } from "./helpers";

const ENTER_KEY = "Enter";
const ESCAPE_KEY = "Escape";

const answerKey = (e: KeyboardEvent): void => {
  if (e.key === ENTER_KEY) finishNote(true);
  if (e.key === ESCAPE_KEY) finishNote(false);
};

const saveNote = (): void => {
  finishNote(true);
};

const keepInside = (e: MouseEvent): void => {
  e.stopPropagation();
};

export function NoteEditor() {
  const t = useTranslation();
  const draft = useFragmentSelection((s) => s.editing?.draft ?? "");
  const ref = useRef<HTMLInputElement>(null);
  useKeyShield(ref, answerKey);
  useLayoutEffect(() => {
    ref.current?.focus();
    ref.current?.select();
  }, []);
  const clear = (e: PointerEvent): void => {
    e.preventDefault();
    e.stopPropagation();
    setDraft("");
    ref.current?.focus();
  };
  return (
    <>
      <input
        ref={ref}
        type="text"
        className="ytloop-note-input"
        value={draft}
        placeholder={t.fragments.notePlaceholder}
        onChange={(e) => {
          setDraft(e.target.value);
        }}
        onBlur={saveNote}
        onClick={keepInside}
        onDoubleClick={keepInside}
      />
      <button className="ytloop-note-clear" title={t.fragments.clearNote} onPointerDown={clear}>
        {t.common.close}
      </button>
    </>
  );
}
