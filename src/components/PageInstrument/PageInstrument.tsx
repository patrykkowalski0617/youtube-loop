import { lazy, Suspense, useLayoutEffect } from "react";
import { createPortal } from "react-dom";

import { DEFAULT_TARGET_NOTE_INDICES } from "@patryk/instrument/theory";

import { displayOf } from "@/components/PackageSurface";
import {
  useInstrumentDoors,
  useMastheadCoverable,
  usePointInForce,
  useSurfaceNode,
  useWindowShown,
} from "@/hooks";
import { usePanelStore, usePickerStore } from "@/store";

import { ChordDisplay } from "./elements/ChordDisplay";
import { InstrumentDoor } from "./elements/InstrumentDoor";
import { useElementBottom } from "./hooks";

const FretboardBoard = lazy(() =>
  import("./elements/FretboardBoard").then((m) => ({ default: m.FretboardBoard })),
);

const PianoBoard = lazy(() =>
  import("./elements/PianoBoard").then((m) => ({ default: m.PianoBoard })),
);

const SURFACE_ID = "ytloop-instrument-surface";
const INSTRUMENT_ID = "ytloop-instrument";
const OVER_MASTHEAD_ATTRIBUTE = "data-over-masthead";
const CHIP_PREVIEW_ATTRIBUTE = "data-chip-preview";

export function PageInstrument() {
  const node = useSurfaceNode(document.body, SURFACE_ID, INSTRUMENT_ID);
  const mounted = usePanelStore((s) => s.mounted);
  const fretboard = useWindowShown("fretboard");
  const piano = useWindowShown("piano");
  const { point } = usePointInForce();
  const shown = fretboard ? "fretboard" : piano ? "piano" : null;
  const { front, back, moving, rest } = useInstrumentDoors(shown);
  const preview = usePickerStore((s) => s.preview);
  const chordPreviewed = usePickerStore((s) => s.open?.kind === "chord" && s.preview !== null);
  const shownState = preview ?? point?.state ?? null;
  const targets = chordPreviewed
    ? "all"
    : (shownState?.targetNoteIndices ?? DEFAULT_TARGET_NOTE_INDICES);
  const coverable = useMastheadCoverable();
  const [measure, bottom] = useElementBottom();
  const role = displayOf(shownState)?.role;
  useLayoutEffect(() => {
    node?.toggleAttribute(OVER_MASTHEAD_ATTRIBUTE, coverable);
    node?.toggleAttribute(CHIP_PREVIEW_ATTRIBUTE, chordPreviewed);
  }, [node, coverable, chordPreviewed]);
  if (!node || !mounted) return null;
  const doors = [back, front].filter((id) => id !== null);
  return createPortal(
    <>
      {doors.map((id) => (
        <Suspense key={id} fallback={null}>
          <InstrumentDoor
            instrument={id}
            leaving={id === back}
            moving={id === back || moving}
            role={role}
            measure={id === back ? undefined : measure}
            onRest={() => {
              rest(id);
            }}
          >
            {id === "fretboard" ? (
              <FretboardBoard
                key={point?.id ?? "blank"}
                point={point}
                preview={preview}
                targets={targets}
              />
            ) : (
              <PianoBoard point={point} preview={preview} targets={targets} />
            )}
          </InstrumentDoor>
        </Suspense>
      ))}
      {shown ? <ChordDisplay top={bottom} /> : null}
    </>,
    node,
  );
}
