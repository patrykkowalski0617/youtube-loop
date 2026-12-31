import { useLayoutEffect, useRef, type RefObject } from "react";

import { useFretboardControllerApi } from "#components/GuitarFretboard/hooks";

import { HIDDEN_BUFFER_OPACITY, VISIBLE_BUFFER_OPACITY } from "../constants";

export interface BufferSwap {
  layerARef: RefObject<HTMLDivElement | null>;
  layerBRef: RefObject<HTMLDivElement | null>;
}

export const useBufferSwap = (): BufferSwap => {
  const layerARef = useRef<HTMLDivElement>(null);
  const layerBRef = useRef<HTMLDivElement>(null);
  const controller = useFretboardControllerApi();

  useLayoutEffect(() => {
    const apply = (frontIsA: boolean) => {
      if (layerARef.current)
        layerARef.current.style.opacity = frontIsA
          ? VISIBLE_BUFFER_OPACITY
          : HIDDEN_BUFFER_OPACITY;
      if (layerBRef.current)
        layerBRef.current.style.opacity = frontIsA
          ? HIDDEN_BUFFER_OPACITY
          : VISIBLE_BUFFER_OPACITY;
    };

    apply(controller.getState().frontIsA);
    return controller.subscribe((s) => s.frontIsA, apply);
  }, [controller]);

  return { layerARef, layerBRef };
};
