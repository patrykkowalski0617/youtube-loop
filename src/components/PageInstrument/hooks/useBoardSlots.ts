import { startTransition, useEffect, useState } from "react";

import { type BoardSlot, type BoardSlots, openingSlots, prepareBoard, showBoard } from "@/core";

const PREPARE_AFTER_MS = 250;
const PREPARE_WITHIN_MS = 250;

const afterPaintWhenIdle = (task: () => void): (() => void) => {
  let cancel = (): void => undefined;
  const timer = setTimeout(() => {
    if (typeof requestIdleCallback === "undefined") {
      task();
      return;
    }
    const handle = requestIdleCallback(task, { timeout: PREPARE_WITHIN_MS });
    cancel = () => {
      cancelIdleCallback(handle);
    };
  }, PREPARE_AFTER_MS);
  return () => {
    clearTimeout(timer);
    cancel();
  };
};

export function useBoardSlots(activeId: string | null, upcomingId: BoardSlot): BoardSlots {
  const [slots, setSlots] = useState(() => openingSlots(activeId));
  const shown = showBoard(slots, activeId);
  if (shown !== slots) setSlots(shown);
  useEffect(
    () =>
      afterPaintWhenIdle(() => {
        startTransition(() => {
          setSlots((now) => prepareBoard(now, upcomingId));
        });
      }),
    [activeId, upcomingId],
  );
  return shown;
}
