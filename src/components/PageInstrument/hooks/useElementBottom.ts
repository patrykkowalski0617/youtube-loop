import { useLayoutEffect, useState } from "react";

export function useElementBottom(): [(element: HTMLElement | null) => void, number] {
  const [element, setElement] = useState<HTMLElement | null>(null);
  const [bottom, setBottom] = useState(0);
  useLayoutEffect(() => {
    if (!element) return;
    const measure = (): void => {
      setBottom(element.offsetTop + element.offsetHeight);
    };
    measure();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => {
      observer.disconnect();
    };
  }, [element]);
  return [setElement, bottom];
}
