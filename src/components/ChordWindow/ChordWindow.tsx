import { type CSSProperties, lazy, Suspense, useRef } from "react";

import { GlassLens } from "@/components/GlassLens";
import { useWindowPlacement } from "@/components/WindowFrame";
import { keyInForce } from "@/core";
import { usePointInForce, useWindowShown } from "@/hooks";
import { raiseWindow, usePanelStore, useWindowStackStore } from "@/store";

const isDialFace = (): boolean => true;

const ChordEditor = lazy(() =>
  import("./elements/ChordEditor").then((m) => ({ default: m.ChordEditor })),
);

export function ChordWindow() {
  const mounted = usePanelStore((s) => s.mounted);
  const shown = useWindowShown("chord");
  const depth = useWindowStackStore((s) => s.order.indexOf("chord"));
  const { points, index, point } = usePointInForce();
  const ref = useRef<HTMLDivElement>(null);
  const startDrag = useWindowPlacement("chord", ref, mounted && shown, isDialFace);
  if (!mounted) return null;
  return (
    <div
      ref={ref}
      id="ytloop-chord"
      className="ytloop-chord-dial"
      hidden={!shown}
      style={{ "--ytloop-stack": depth } as CSSProperties}
      onPointerDownCapture={() => {
        raiseWindow("chord");
      }}
    >
      <GlassLens shape="disc" />
      {shown ? (
        <Suspense fallback={null}>
          <ChordEditor
            key={point?.id ?? "blank"}
            point={point}
            keyInForce={point ? keyInForce(points, index) : null}
            onFaceGrab={startDrag}
          />
        </Suspense>
      ) : null}
    </div>
  );
}
