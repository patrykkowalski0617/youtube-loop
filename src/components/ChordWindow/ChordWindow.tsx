import { lazy, Suspense } from "react";

import { WindowFrame } from "@/components/WindowFrame";
import { keyInForce } from "@/core";
import { usePointInForce, useTranslation, useWindowShown } from "@/hooks";
import { usePanelStore } from "@/store";

const ChordEditor = lazy(() =>
  import("./elements/ChordEditor").then((m) => ({ default: m.ChordEditor })),
);

export function ChordWindow() {
  const t = useTranslation();
  const mounted = usePanelStore((s) => s.mounted);
  const shown = useWindowShown("chord");
  const { points, index, point } = usePointInForce();
  if (!mounted) return null;
  return (
    <WindowFrame
      id="chord"
      elementId="ytloop-chord"
      shown={shown}
      closable
      title={t.windows.names.chord}
    >
      {shown && point ? (
        <Suspense fallback={<p className="ytloop-loading">{t.fretboard.loading}</p>}>
          <ChordEditor key={point.id} point={point} keyInForce={keyInForce(points, index)} />
        </Suspense>
      ) : (
        <p className="ytloop-loading">{t.fretboard.pickPoint}</p>
      )}
    </WindowFrame>
  );
}
