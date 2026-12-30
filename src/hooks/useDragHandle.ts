import { type MouseEvent, type RefObject, useEffect, useRef } from "react";

export function useDragHandle(
  ref: RefObject<HTMLElement | null>,
  isHandle: (target: EventTarget | null) => boolean,
  begin: (node: HTMLElement, grab: MouseEvent) => () => void,
): (e: MouseEvent) => void {
  const stop = useRef<(() => void) | null>(null);
  useEffect(
    () => () => {
      stop.current?.();
    },
    [],
  );
  return (e) => {
    const node = ref.current;
    if (!node || !isHandle(e.target)) return;
    e.preventDefault();
    stop.current?.();
    stop.current = begin(node, e);
  };
}
