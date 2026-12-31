import { useEffect, useRef, useState } from "react";

import { type FretRange } from "@/core";

interface Draft {
  pointId: string | null;
  range: FretRange;
}

export function useDraggedRange(pointId: string | null, save: (range: FretRange) => boolean) {
  const [draft, setDraft] = useState<Draft | null>(null);
  const dragged = useRef<FretRange | null>(null);
  const latestSave = useRef(save);
  useEffect(() => {
    latestSave.current = save;
  });
  useEffect(() => {
    const release = (): void => {
      if (!dragged.current) return;
      if (latestSave.current(dragged.current)) setDraft(null);
      dragged.current = null;
    };
    window.addEventListener("pointerup", release);
    return () => {
      window.removeEventListener("pointerup", release);
    };
  }, []);
  const drag = (next: FretRange): void => {
    dragged.current = next;
    setDraft({ pointId, range: next });
  };
  return { draft: draft?.pointId === pointId ? draft.range : null, drag };
}
