import { useLayoutEffect, useRef } from "react";

import { TAG_NAME_MAX } from "@/core";
import { useKeyShield } from "@/hooks";
import { renameTag } from "@/player";
import { saveInBackground } from "@/storage";

const ENTER_KEY = "Enter";
const ESCAPE_KEY = "Escape";

interface RenameFieldProps {
  name: string;
  onDone: () => void;
}

export function RenameField({ name, onDone }: RenameFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const closedRef = useRef(false);
  const close = (save: boolean): void => {
    if (closedRef.current) return;
    closedRef.current = true;
    if (save) saveInBackground(renameTag(name, inputRef.current?.value ?? name));
    onDone();
  };
  useKeyShield(inputRef, (e) => {
    if (e.key === ENTER_KEY) close(true);
    if (e.key === ESCAPE_KEY) close(false);
  });
  useLayoutEffect(() => {
    inputRef.current?.focus();
    inputRef.current?.select();
  }, []);
  return (
    <input
      ref={inputRef}
      className="ytloop-tag-rename"
      type="text"
      defaultValue={name}
      maxLength={TAG_NAME_MAX}
      onBlur={() => {
        close(true);
      }}
      onClick={(e) => {
        e.stopPropagation();
      }}
    />
  );
}
