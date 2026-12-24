import { type RefObject, useEffect } from "react";

import { makeScrubbable, type ScrubbableOptions } from "../helpers";

export function useScrub(
  ref: RefObject<HTMLInputElement | null>,
  options: ScrubbableOptions,
): void {
  useEffect(() => {
    const input = ref.current;
    if (!input) return;
    return makeScrubbable(input, options);
  }, [ref, options]);
}
