import { type RefObject, useLayoutEffect, useState } from "react";

import { canAnimate } from "@/components/ui";
import { type WindowId } from "@/core";
import { playGenie } from "../helpers";

export function useGenie(
  ref: RefObject<HTMLElement | null>,
  id: WindowId,
  shown: boolean,
): boolean {
  const [seen, setSeen] = useState(shown);
  const [moving, setMoving] = useState(false);
  if (seen !== shown) {
    setSeen(shown);
    setMoving(canAnimate());
  }
  useLayoutEffect(() => {
    const node = ref.current;
    if (!node || !moving) return;
    const animation = playGenie(node, id, shown);
    animation.onfinish = () => {
      setMoving(false);
    };
    return () => {
      animation.cancel();
    };
  }, [ref, id, shown, moving]);
  return shown || moving;
}
