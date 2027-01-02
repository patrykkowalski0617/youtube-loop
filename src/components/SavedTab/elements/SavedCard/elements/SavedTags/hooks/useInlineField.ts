import { useLayoutEffect, useRef } from "react";

import { ENTER_KEY, ESCAPE_KEY } from "@/components/ui";
import { useKeyShield } from "@/hooks";

export function useInlineField(onSave: (text: string) => void, onDone: () => void) {
  const field = useRef<HTMLInputElement>(null);
  const closed = useRef(false);
  const close = (text?: string): void => {
    if (closed.current) return;
    closed.current = true;
    if (text !== undefined) onSave(text);
    onDone();
  };
  const saveTyped = (): void => {
    close(field.current?.value);
  };
  useKeyShield(field, (e) => {
    if (e.key === ENTER_KEY) saveTyped();
    if (e.key === ESCAPE_KEY) close();
  });
  useLayoutEffect(() => {
    field.current?.focus();
    field.current?.select();
  }, []);
  return { field, save: close, saveTyped };
}
