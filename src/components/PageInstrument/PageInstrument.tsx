import { useLayoutEffect } from "react";
import { createPortal } from "react-dom";

import { upcomingPointId } from "@/core";
import {
  useInstrumentDoors,
  useMastheadCoverable,
  usePlayerStore,
  usePointInForce,
  useSurfaceNode,
  useWindowShown,
} from "@/hooks";
import { isLooping } from "@/player";
import { usePanelStore, usePickerStore } from "@/store";

import { BoardStage } from "./elements/BoardStage";
import { ChordDisplay } from "./elements/ChordDisplay";
import { InstrumentDoor } from "./elements/InstrumentDoor";
import { useBoardSlots, useElementBottom } from "./hooks";

const SURFACE_ID = "ytloop-instrument-surface";
const INSTRUMENT_ID = "ytloop-instrument";
const OVER_MASTHEAD_ATTRIBUTE = "data-over-masthead";
const CHIP_PREVIEW_ATTRIBUTE = "data-chip-preview";
const MOVING_ATTRIBUTE = "data-moving";

export function PageInstrument() {
  const node = useSurfaceNode(document.body, SURFACE_ID, INSTRUMENT_ID);
  const mounted = usePanelStore((s) => s.mounted);
  const fretboard = useWindowShown("fretboard");
  const piano = useWindowShown("piano");
  const { point, points } = usePointInForce();
  const looping = usePlayerStore(isLooping);
  const start = usePlayerStore((s) => s.settings.start);
  const end = usePlayerStore((s) => s.settings.end);
  const fullLook = usePlayerStore((s) => s.global.performance === "full");
  const activeId = point?.id ?? null;
  const loop = looping ? { start, end } : null;
  const slots = useBoardSlots(activeId, upcomingPointId(points, activeId, loop));
  const shown = fretboard ? "fretboard" : piano ? "piano" : null;
  const { front, back, moving, rest } = useInstrumentDoors(shown);
  const preview = usePickerStore((s) => s.preview);
  const chordPreviewed = usePickerStore((s) => s.open?.kind === "chord" && s.preview !== null);
  const coverable = useMastheadCoverable();
  const [measure, bottom] = useElementBottom();
  useLayoutEffect(() => {
    node?.toggleAttribute(OVER_MASTHEAD_ATTRIBUTE, coverable);
    node?.toggleAttribute(CHIP_PREVIEW_ATTRIBUTE, chordPreviewed && fullLook);
    node?.toggleAttribute(MOVING_ATTRIBUTE, moving);
  }, [node, coverable, chordPreviewed, fullLook, moving]);
  if (!node || !mounted) return null;
  const doors = [back, front].filter((id) => id !== null);
  return createPortal(
    <>
      {doors.map((id) => (
        <InstrumentDoor
          key={id}
          instrument={id}
          leaving={id === back}
          moving={id === back || moving}
          measure={id === back ? undefined : measure}
          onRest={() => {
            rest(id);
          }}
        >
          <BoardStage
            instrument={id}
            leaving={id === back}
            slots={slots}
            points={points}
            loop={loop}
            preview={preview}
            chordPreviewed={chordPreviewed}
          />
        </InstrumentDoor>
      ))}
      {shown ? <ChordDisplay top={bottom} /> : null}
    </>,
    node,
  );
}
