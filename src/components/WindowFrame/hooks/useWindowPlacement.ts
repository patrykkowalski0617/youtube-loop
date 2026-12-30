import { type RefObject, useCallback } from "react";

import { type Grab } from "@/components/ui";
import { type WindowId } from "@/core";
import { useDragHandle, useSettledPosition } from "@/hooks";
import { beginWindowDrag, isWindowHandle, settleWindow } from "../helpers";

export function useWindowPlacement(
  id: WindowId,
  ref: RefObject<HTMLElement | null>,
  shown: boolean,
) {
  const settle = useCallback(
    (node: HTMLElement) => {
      settleWindow(id, node);
    },
    [id],
  );
  useSettledPosition(ref, shown, settle);
  return useDragHandle(ref, isWindowHandle, (node: HTMLElement, grab: Grab) =>
    beginWindowDrag(id, node, grab),
  );
}
