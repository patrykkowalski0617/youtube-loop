import { lazy, Suspense, useLayoutEffect } from "react";
import { createPortal } from "react-dom";

import {
  useInstrumentDoors,
  useMastheadCoverable,
  usePointInForce,
  useSurfaceNode,
  useWindowShown,
} from "@/hooks";
import { usePanelStore } from "@/store";

import { InstrumentDoor } from "./elements/InstrumentDoor";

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
  const shown = fretboard ? "fretboard" : piano ? "piano" : null;
  const { front, back, moving, rest } = useInstrumentDoors(shown);
  const coverable = useMastheadCoverable();
  useLayoutEffect(() => {
    node?.toggleAttribute(OVER_MASTHEAD_ATTRIBUTE, coverable);
  }, [node, coverable]);
  if (!node || !mounted) return null;
  const doors = [back, front].filter((id) => id !== null);
  return createPortal(
    doors.map((id) => (
      <Suspense key={id} fallback={null}>
        <InstrumentDoor
          leaving={id === back}
          moving={id === back || moving}
          onRest={() => {
            rest(id);
          }}
        >
          {id === "fretboard" ? (
            <FretboardBoard key={point?.id ?? "blank"} point={point} />
          ) : (
            <PianoBoard point={point} />
          )}
        </InstrumentDoor>
      </Suspense>
    )),
    node,
  );
}
