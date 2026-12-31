import { type CSSProperties, lazy, Suspense, useRef } from "react";

import { GlassLens } from "@/components/GlassLens";
import { useWindowPlacement } from "@/components/WindowFrame";
import { keyInForce } from "@/core";
import { usePicker, usePickerDismiss, usePresence } from "@/hooks";
import { raiseWindow, usePanelStore, useWindowStackStore } from "@/store";

const OPENERS = ".ytloop-display";

const isDialFace = (): boolean => true;

const ChordEditor = lazy(() =>
  import("./elements/ChordEditor").then((m) => ({ default: m.ChordEditor })),
);

export function ChordWindow() {
  const visible = usePanelStore((s) => s.visible);
  const depth = useWindowStackStore((s) => s.order.indexOf("chord"));
  const picker = usePicker("chord");
  const shown = visible && picker.shown;
  const { point, points, index } = picker;
  const ref = useRef<HTMLDivElement>(null);
  const startDrag = useWindowPlacement("chord", ref, shown, isDialFace);
  const { present, phase, rest } = usePresence(shown);
  usePickerDismiss(ref, shown, OPENERS);
  return (
    <div
      ref={ref}
      id="ytloop-chord"
      className="ytloop-chord-dial"
      hidden={!present}
      data-motion
      data-phase={phase}
      onAnimationEnd={(event) => {
        if (event.target === event.currentTarget) rest();
      }}
      style={{ "--ytloop-stack": depth } as CSSProperties}
      onPointerDownCapture={() => {
        raiseWindow("chord");
      }}
    >
      {present && point ? (
        <>
          <GlassLens shape="disc" />
          <Suspense fallback={null}>
            <ChordEditor
              key={point.id}
              point={point}
              keyInForce={keyInForce(points, index)}
              onFaceGrab={startDrag}
            />
          </Suspense>
        </>
      ) : null}
    </div>
  );
}
