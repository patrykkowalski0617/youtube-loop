import { useEffect, useRef, useState } from "react";

import { type FretRange } from "@/core";

export function useDraggedRange(save: (range: FretRange) => void) {
  const [draft, setDraft] = useState<FretRange | null>(null);
  const dragged = useRef<FretRange | null>(null);
  const latestSave = useRef(save);
  useEffect(() => {
    latestSave.current = save;
  });
  useEffect(() => {
    const release = (): void => {
      if (!dragged.current) return;
      latestSave.current(dragged.current);
      dragged.current = null;
    };
    window.addEventListener("pointerup", release);
    return () => {
      window.removeEventListener("pointerup", release);
    };
  }, []);
  const drag = (next: FretRange): void => {
    dragged.current = next;
    setDraft(next);
  };
  return { draft, drag };
}
