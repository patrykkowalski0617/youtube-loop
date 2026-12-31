import { type KeyboardEvent, useCallback, useEffect, useRef } from "react";
import { useMediaQuery } from "#hooks";

import { getShapePick } from "../helpers";
import type { ShapePickerProps } from "../types";

export const useShapeItemEvents = (
  onShapePreview: ShapePickerProps["onShapePreview"],
  select: (value: string) => void,
) => {
  const canHover = useMediaQuery("(hover: hover)");
  const latest = useRef(onShapePreview);
  const previewing = useRef(false);

  useEffect(() => {
    latest.current = onShapePreview;
  });

  const clearPreview = useCallback(() => {
    if (!previewing.current) return;
    previewing.current = false;
    latest.current?.(null);
  }, []);

  useEffect(() => clearPreview, [clearPreview]);

  const preview = (value: string) => {
    previewing.current = true;
    onShapePreview?.(getShapePick(value));
  };

  return (value: string) => {
    const pick = () => select(value);

    if (!onShapePreview) return { onClick: pick };

    return {
      onClick: pick,
      tabIndex: 0,
      onMouseEnter: canHover ? () => preview(value) : undefined,
      onMouseLeave: clearPreview,
      onFocus: (event: { currentTarget: Element }) => {
        if (event.currentTarget.matches(":focus-visible")) preview(value);
      },
      onBlur: clearPreview,
      onKeyDown: (event: KeyboardEvent) => {
        if (event.key !== "Enter" && event.key !== " ") return;
        event.preventDefault();
        pick();
      },
    };
  };
};
