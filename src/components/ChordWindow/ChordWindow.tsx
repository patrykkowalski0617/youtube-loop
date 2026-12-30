import { type CSSProperties, lazy, Suspense } from "react";

import { keyInForce } from "@/core";
import { usePointInForce, useWindowShown } from "@/hooks";
import { raiseWindow, usePanelStore, useWindowStackStore } from "@/store";

const ChordEditor = lazy(() =>
  import("./elements/ChordEditor").then((m) => ({ default: m.ChordEditor })),
);

export function ChordWindow() {
  const mounted = usePanelStore((s) => s.mounted);
  const shown = useWindowShown("chord");
  const depth = useWindowStackStore((s) => s.order.indexOf("chord"));
  const { points, index, point } = usePointInForce();
  if (!mounted) return null;
  return (
    <div
      id="ytloop-chord"
      className="ytloop-chord-dial"
      hidden={!shown}
      style={{ "--ytloop-stack": depth } as CSSProperties}
      onPointerDownCapture={() => {
        raiseWindow("chord");
      }}
    >
      {shown ? (
        <Suspense fallback={null}>
          <ChordEditor
            key={point?.id ?? "blank"}
            point={point}
            keyInForce={point ? keyInForce(points, index) : null}
          />
        </Suspense>
      ) : null}
    </div>
  );
}
