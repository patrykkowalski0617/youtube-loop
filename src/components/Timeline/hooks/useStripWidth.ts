import { useLayoutEffect, useState } from "react";

export function useStripWidth(strip: HTMLElement): number {
  const [width, setWidth] = useState(0);
  useLayoutEffect(() => {
    if (typeof ResizeObserver === "undefined") return;
    const measure = (): void => {
      setWidth(strip.clientWidth);
    };
    const observer = new ResizeObserver(measure);
    measure();
    observer.observe(strip);
    return () => {
      observer.disconnect();
    };
  }, [strip]);
  return width;
}
