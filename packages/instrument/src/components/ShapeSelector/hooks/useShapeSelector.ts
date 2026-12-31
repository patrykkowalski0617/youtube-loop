import { type CSSProperties, useCallback, useMemo, useState } from "react";

import { useTranslation } from "#i18n";
import type { ShapePick } from "#components/ShapePicker/types";

import { currentShapeName, portalHost, projectStyle } from "../helpers";
import type { ShapeSelectorProps } from "../types";

export const useShapeSelector = ({
  state,
  onShapePick,
}: ShapeSelectorProps) => {
  const t = useTranslation();
  const [open, setOpen] = useState(false);
  const [host, setHost] = useState<Element | DocumentFragment | null>(null);

  const [trigger, setTrigger] = useState<HTMLButtonElement | null>(null);
  const [carried, setCarried] = useState<CSSProperties>({});

  const triggerRef = useCallback((node: HTMLButtonElement | null) => {
    if (!node) return;
    setTrigger(node);
    setHost(portalHost(node));
  }, []);

  const onOpenChange = (next: boolean) => {
    if (next && trigger) setCarried(projectStyle(trigger));
    setOpen(next);
  };

  const name = useMemo(() => currentShapeName(state), [state]);
  const isCustom = Boolean(state.customShapePitchClasses);

  const selected = useMemo<ShapePick | null>(
    () =>
      state.guitarShapeDataKey && state.semitoneOffsetFromMajorRoot !== null
        ? {
            shapeKey: state.guitarShapeDataKey,
            offset: state.semitoneOffsetFromMajorRoot,
          }
        : null,
    [state.guitarShapeDataKey, state.semitoneOffsetFromMajorRoot],
  );

  const pick = (shape: ShapePick) => {
    onShapePick?.(shape);
    setOpen(false);
  };

  const spokenName = isCustom
    ? t.shapeSelector.custom
    : name
      ? `${name.rootNote} ${name.shapeName}`.trim()
      : t.dial.chooseShape;

  return {
    open,
    onOpenChange,
    carried,
    host,
    triggerRef,
    name: isCustom ? null : name,
    label: isCustom ? t.shapeSelector.custom : null,
    ariaLabel: t.shapeSelector.change(spokenName),
    closeLabel: t.shapeSelector.close,
    placeholder: t.dial.chooseShape,
    disabled: !state.unifiedMusicKeysDataKey || !state.baseChordDataKey,
    selected,
    pick,
  };
};
