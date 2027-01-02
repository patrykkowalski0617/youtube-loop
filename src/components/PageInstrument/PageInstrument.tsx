import { useLayoutEffect } from "react";
import { createPortal } from "react-dom";

import { upcomingPointId } from "@/core";
import {
  useMastheadCoverable,
  usePlayerStore,
  usePointInForce,
  usePresence,
  useSurfaceNode,
  useWindowShown,
} from "@/hooks";
import { isLooping, swapInstruments } from "@/player";
import { usePreviewStore, useWindowsStore } from "@/store";

import { BoardStage } from "./elements/BoardStage";
import { InstrumentDoor } from "./elements/InstrumentDoor";
import { useBoardSlots } from "./hooks";

const SURFACE_ID = "ytloop-instrument-surface";
const INSTRUMENT_ID = "ytloop-instrument";
const OVER_MASTHEAD_ATTRIBUTE = "data-over-masthead";
const MOVING_ATTRIBUTE = "data-moving";

export function PageInstrument() {
  const node = useSurfaceNode(document.body, SURFACE_ID, INSTRUMENT_ID);
  const mounted = useWindowsStore((s) => s.mounted);
  const fretboard = useWindowShown("fretboard");
  const piano = useWindowShown("piano");
  const { point, points } = usePointInForce();
  const looping = usePlayerStore(isLooping);
  const start = usePlayerStore((s) => s.settings.start);
  const end = usePlayerStore((s) => s.settings.end);
  const activeId = point?.id ?? null;
  const loop = looping ? { start, end } : null;
  const slots = useBoardSlots(activeId, upcomingPointId(points, activeId, loop));
  const neck = usePresence(fretboard);
  const keys = usePresence(piano);
  const order = usePlayerStore((s) => s.global.instrumentOrder);
  const presences = { fretboard: neck, piano: keys };
  const doors = order.flatMap((id) => {
    if (id !== "fretboard" && id !== "piano") return [];
    const presence = presences[id];
    return presence.present ? [{ id, ...presence }] : [];
  });
  const moving = doors.some((door) => door.phase !== undefined);
  const swappable = fretboard && piano;
  const preview = usePreviewStore((s) => s.preview);
  const coverable = useMastheadCoverable();
  useLayoutEffect(() => {
    node?.toggleAttribute(OVER_MASTHEAD_ATTRIBUTE, coverable);
    node?.toggleAttribute(MOVING_ATTRIBUTE, moving);
  }, [node, coverable, moving]);
  if (!node || !mounted) return null;
  return createPortal(
    <>
      {doors.map(({ id, phase, rest }, index) => (
        <InstrumentDoor
          key={id}
          instrument={id}
          place={index === 0 ? "top" : "bottom"}
          swappable={swappable}
          onSwap={swapInstruments}
          leaving={phase === "out"}
          moving={phase !== undefined}
          onRest={rest}
        >
          <BoardStage
            instrument={id}
            leaving={phase === "out"}
            slots={slots}
            points={points}
            loop={loop}
            preview={preview}
          />
        </InstrumentDoor>
      ))}
    </>,
    node,
  );
}
