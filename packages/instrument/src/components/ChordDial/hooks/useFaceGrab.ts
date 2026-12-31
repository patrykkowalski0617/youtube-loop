import type { PointerEvent } from "react";

import { useChordDialEvents } from "./useChordDialEvents";
import { useChordDialView } from "./useChordDialView";

const PRIMARY_BUTTON = 0;

export const useFaceGrab = () => {
  const { faceGrabbable } = useChordDialView();
  const { onFaceGrab } = useChordDialEvents();

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (event.button !== PRIMARY_BUTTON) return;
    if (event.target !== event.currentTarget) return;
    onFaceGrab(event);
  };

  return {
    grabbable: faceGrabbable,
    onPointerDown: faceGrabbable ? onPointerDown : undefined,
  };
};
