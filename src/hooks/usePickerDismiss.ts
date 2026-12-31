import { type RefObject, useEffect, useMemo } from "react";

import { closePicker } from "@/store";

import { useOutsidePointerDown } from "./useOutsidePointerDown";

const ESCAPE_KEY = "Escape";

export function usePickerDismiss(
  ref: RefObject<HTMLElement | null>,
  shown: boolean,
  openers: string,
): void {
  const inside = useMemo(() => [ref], [ref]);
  useOutsidePointerDown(
    inside,
    () => {
      if (shown) closePicker();
    },
    openers,
  );
  useEffect(() => {
    if (!shown) return;
    const onKey = (event: KeyboardEvent): void => {
      if (event.key !== ESCAPE_KEY) return;
      event.preventDefault();
      event.stopPropagation();
      closePicker();
    };
    window.addEventListener("keydown", onKey, true);
    return () => {
      window.removeEventListener("keydown", onKey, true);
    };
  }, [shown]);
}
