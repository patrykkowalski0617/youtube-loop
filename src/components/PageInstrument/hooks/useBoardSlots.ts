import { startTransition, useEffect, useState } from "react";

import { type BoardSlot, type BoardSlots, openingSlots, prepareBoard, showBoard } from "@/core";

const PREPARE_WITHIN_MS = 500;

const afterPaintWhenIdle = (task: () => void): (() => void) => {
  let cancel = (): void => undefined;
  const frame = requestAnimationFrame(() => {
    if (typeof requestIdleCallback === "undefined") {
      const timer = setTimeout(task);
      cancel = () => {
        clearTimeout(timer);
      };
      return;
    }
    const handle = requestIdleCallback(task, { timeout: PREPARE_WITHIN_MS });
    cancel = () => {
      cancelIdleCallback(handle);
    };
  });
  return () => {
    cancelAnimationFrame(frame);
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
