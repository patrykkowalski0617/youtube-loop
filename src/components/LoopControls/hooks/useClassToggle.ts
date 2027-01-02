import { type RefObject, useLayoutEffect } from "react";

export function useClassToggle(
  ref: RefObject<HTMLElement | null>,
  className: string,
  on: boolean,
): void {
  useLayoutEffect(() => {
    ref.current?.classList.toggle(className, on);
  }, [ref, className, on]);
}
