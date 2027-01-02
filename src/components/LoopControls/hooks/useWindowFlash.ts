import { type RefObject, useEffect, useRef } from "react";

const FLASH_CLASS = "ytloop-flash";
const FLASH_MS = 900;

export function useWindowFlash(ref: RefObject<HTMLElement | null>, flashes: number): void {
  const seen = useRef(flashes);
  useEffect(() => {
    const panel = ref.current;
    if (!panel || flashes === seen.current) return;
    seen.current = flashes;
    panel.classList.add(FLASH_CLASS);
    const timer = setTimeout(() => {
      panel.classList.remove(FLASH_CLASS);
    }, FLASH_MS);
    return () => {
      clearTimeout(timer);
      panel.classList.remove(FLASH_CLASS);
    };
  }, [ref, flashes]);
}
