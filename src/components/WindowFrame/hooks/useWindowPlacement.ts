import { type RefObject, useCallback } from "react";

import { type Grab } from "@/components/ui";
import { useDragHandle, useSettledPosition } from "@/hooks";
import { type StackId } from "@/store";
import { beginWindowDrag, isWindowHandle, settleWindow } from "../helpers";

export function useWindowPlacement(
  id: StackId,
  ref: RefObject<HTMLElement | null>,
  shown: boolean,
  isHandle: (target: EventTarget | null) => boolean = isWindowHandle,
) {
  const settle = useCallback(
    (node: HTMLElement) => {
      settleWindow(id, node);
    },
    [id],
  );
  useSettledPosition(ref, shown, settle);
  return useDragHandle(ref, isHandle, (node: HTMLElement, grab: Grab) =>
    beginWindowDrag(id, node, grab),
  );
}
