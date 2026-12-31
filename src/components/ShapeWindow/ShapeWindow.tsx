import { type CSSProperties, lazy, Suspense, useRef } from "react";

import { GlassLens } from "@/components/GlassLens";
import { displayOf } from "@/components/PackageSurface";
import { useWindowPlacement, WINDOW_HEAD_CLASS } from "@/components/WindowFrame";
import { usePicker, usePickerDismiss, usePresence, useTranslation } from "@/hooks";
import { raiseWindow, usePanelStore, useWindowStackStore } from "@/store";

const OPENERS = ".ytloop-display";

const ShapeEditor = lazy(() =>
  import("./elements/ShapeEditor").then((m) => ({ default: m.ShapeEditor })),
);

export function ShapeWindow() {
  const t = useTranslation();
  const visible = usePanelStore((s) => s.visible);
  const depth = useWindowStackStore((s) => s.order.indexOf("shape"));
  const picker = usePicker("shape");
  const shown = visible && picker.shown;
  const { point } = picker;
  const ref = useRef<HTMLDivElement>(null);
  const startDrag = useWindowPlacement("shape", ref, shown);
  const { present, phase, rest } = usePresence(shown);
  usePickerDismiss(ref, shown, OPENERS);
  const text = displayOf(point?.state ?? null);
  return (
    <div
      ref={ref}
      id="ytloop-shape"
      className="ytloop-shape-glass"
      data-role={text?.role}
      hidden={!present}
      data-motion
      data-phase={phase}
      onAnimationEnd={(event) => {
        if (event.target === event.currentTarget) rest();
      }}
      style={{ "--ytloop-stack": depth } as CSSProperties}
      onMouseDown={startDrag}
      onPointerDownCapture={() => {
        raiseWindow("shape");
      }}
    >
      {present && point?.state && text ? (
        <>
          <GlassLens shape="tile" />
          <header className={`${WINDOW_HEAD_CLASS} ytloop-tint`} data-role={text.role}>
            <b>{text.chord}</b>
            {text.numeral ? <i>{text.numeral}</i> : null}
            <span>{t.display.shape}</span>
          </header>
          <Suspense fallback={null}>
            <ShapeEditor pointId={point.id} state={point.state} />
          </Suspense>
        </>
      ) : null}
    </div>
  );
}
