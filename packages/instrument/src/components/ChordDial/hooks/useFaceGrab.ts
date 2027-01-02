import type { PointerEvent } from "react";

import { useChordDialView } from "./useChordDialView";

const PRIMARY_BUTTON = 0;

export const useFaceGrab = () => {
  const { onFaceGrab } = useChordDialView();
  const grabbable = onFaceGrab !== undefined;

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (event.button !== PRIMARY_BUTTON) return;
    if (event.target !== event.currentTarget) return;
    onFaceGrab?.(event);
  };

  return {
    grabbable,
    onPointerDown: grabbable ? onPointerDown : undefined,
  };
};
