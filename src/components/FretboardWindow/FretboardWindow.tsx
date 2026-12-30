import { lazy, Suspense } from "react";

import { PLUS_SVG } from "@/components/ui";
import { WindowFrame } from "@/components/WindowFrame";
import { usePlayerStore, usePointInForce, useTranslation, useWindowShown } from "@/hooks";
import { addPointAtCurrentTime } from "@/player";
import { usePanelStore } from "@/store";

import { PointSummary } from "./elements/PointSummary";

const FretboardBoard = lazy(() =>
  import("./elements/FretboardBoard").then((m) => ({ default: m.FretboardBoard })),
);

const ADD_ICON = { __html: PLUS_SVG };

export function FretboardWindow() {
  const t = useTranslation();
  const mounted = usePanelStore((s) => s.mounted);
  const shown = useWindowShown("fretboard");
  const ready = usePlayerStore((s) => s.duration !== null);
  const { point } = usePointInForce();
  if (!mounted) return null;
  return (
    <WindowFrame
      id="fretboard"
      elementId="ytloop-fretboard"
      shown={shown}
      title={t.windows.names.fretboard}
      actions={
        <button
          className="ytloop-btn ytloop-fretboard-add"
          title={t.fretboard.addPointTitle}
          disabled={!ready}
          onClick={addPointAtCurrentTime}
        >
          <span aria-hidden="true" dangerouslySetInnerHTML={ADD_ICON} />
          {t.fretboard.addPoint}
        </button>
      }
    >
      <PointSummary />
      {shown ? (
        <Suspense fallback={<p className="ytloop-loading">{t.fretboard.loading}</p>}>
          <FretboardBoard key={point?.id ?? "none"} point={point} />
        </Suspense>
      ) : null}
    </WindowFrame>
  );
}
