import { type MouseEvent, type RefObject, useEffect, useRef } from "react";

import { beginPanelDrag, isDragHandle } from "../helpers";

export function usePanelDrag(ref: RefObject<HTMLElement | null>): (e: MouseEvent) => void {
  const stop = useRef<(() => void) | null>(null);
  useEffect(
    () => () => {
      stop.current?.();
    },
    [],
  );
  return (e) => {
    const panel = ref.current;
    if (!panel || !isDragHandle(e.target)) return;
    e.preventDefault();
    stop.current?.();
    stop.current = beginPanelDrag(panel, e);
  };
}
