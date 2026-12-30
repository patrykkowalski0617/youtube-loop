import { type RefObject, useEffect } from "react";

const CLEARANCE_PROPERTY = "--taskbar-clearance";
const CLEARANCE_GAP_PX = 16;

export function useTaskbarClearance(ref: RefObject<HTMLElement | null>): void {
  useEffect(() => {
    const bar = ref.current;
    if (!bar || typeof ResizeObserver === "undefined") return;
    const page = document.documentElement.style;
    const observer = new ResizeObserver(() => {
      page.setProperty(CLEARANCE_PROPERTY, `${bar.offsetHeight + CLEARANCE_GAP_PX}px`);
    });
    observer.observe(bar);
    return () => {
      observer.disconnect();
      page.removeProperty(CLEARANCE_PROPERTY);
    };
  }, [ref]);
}
