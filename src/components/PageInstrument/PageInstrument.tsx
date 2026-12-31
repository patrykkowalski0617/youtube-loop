import { lazy, Suspense, useLayoutEffect } from "react";
import { createPortal } from "react-dom";

import { useMastheadCoverable, usePointInForce, useSurfaceNode, useWindowShown } from "@/hooks";
import { usePanelStore } from "@/store";

const FretboardBoard = lazy(() =>
  import("./elements/FretboardBoard").then((m) => ({ default: m.FretboardBoard })),
);

const PianoBoard = lazy(() =>
  import("./elements/PianoBoard").then((m) => ({ default: m.PianoBoard })),
);

const SURFACE_ID = "ytloop-instrument-surface";
const INSTRUMENT_ID = "ytloop-instrument";
const OVER_MASTHEAD_ATTRIBUTE = "data-over-masthead";

export function PageInstrument() {
  const node = useSurfaceNode(document.body, SURFACE_ID, INSTRUMENT_ID);
  const mounted = usePanelStore((s) => s.mounted);
  const fretboard = useWindowShown("fretboard");
  const piano = useWindowShown("piano");
  const { point } = usePointInForce();
  const coverable = useMastheadCoverable();
  useLayoutEffect(() => {
    node?.toggleAttribute(OVER_MASTHEAD_ATTRIBUTE, coverable);
  }, [node, coverable]);
  if (!node || !mounted || !(fretboard || piano)) return null;
  return createPortal(
    <Suspense fallback={null}>
      {fretboard ? (
        <FretboardBoard key={point?.id ?? "blank"} point={point} />
      ) : (
        <PianoBoard point={point} />
      )}
    </Suspense>,
    node,
  );
}
