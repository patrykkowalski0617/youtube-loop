import { lazy, Suspense } from "react";

import { WindowFrame } from "@/components/WindowFrame";
import { usePointInForce, useTranslation, useWindowShown } from "@/hooks";
import { usePanelStore } from "@/store";

const ShapeEditor = lazy(() =>
  import("./elements/ShapeEditor").then((m) => ({ default: m.ShapeEditor })),
);

export function ShapeWindow() {
  const t = useTranslation();
  const mounted = usePanelStore((s) => s.mounted);
  const shown = useWindowShown("shape");
  const { point } = usePointInForce();
  if (!mounted) return null;
  const hint = point ? t.fretboard.chordFirst : t.fretboard.pickPoint;
  return (
    <WindowFrame
      id="shape"
      elementId="ytloop-shape"
      shown={shown}
      closable
      title={t.windows.names.shape}
    >
      {shown && point?.state ? (
        <Suspense fallback={<p className="ytloop-loading">{t.fretboard.loading}</p>}>
          <ShapeEditor pointId={point.id} state={point.state} />
        </Suspense>
      ) : (
        <p className="ytloop-loading">{hint}</p>
      )}
    </WindowFrame>
  );
}
