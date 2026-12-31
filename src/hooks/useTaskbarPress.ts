import { useRef } from "react";

import { type WindowId } from "@/core";
import { focusWindow, isWindowShown, minimizeWindow } from "@/player";

const KEYBOARD_CLICK = 0;
const FIRST_CLICK = 1;

export function useTaskbarPress(id: WindowId): (clicks: number) => void {
  const shownBefore = useRef(false);
  return (clicks) => {
    if (clicks <= FIRST_CLICK) shownBefore.current = isWindowShown(id);
    const minimizes = shownBefore.current && (clicks === KEYBOARD_CLICK || clicks > FIRST_CLICK);
    if (minimizes) minimizeWindow(id);
    else focusWindow(id);
  };
}
