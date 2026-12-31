import { type RefObject, useLayoutEffect } from "react";

import { type WindowId } from "@/core";
import { usePlayerStore } from "@/hooks";
import { registerDocked, scheduleDocking } from "../helpers";

export function useDockArrangement(
  id: WindowId,
  ref: RefObject<HTMLElement | null>,
  shown: boolean,
): void {
  const windows = usePlayerStore((s) => s.global.windows);
  useLayoutEffect(() => {
    const node = ref.current;
    return node ? registerDocked(id, node) : undefined;
  }, [id, ref]);
  useLayoutEffect(() => {
    scheduleDocking();
  }, [shown, windows]);
}
