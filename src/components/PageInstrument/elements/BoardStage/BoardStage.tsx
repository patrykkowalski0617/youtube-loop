import { lazy, Suspense } from "react";

import { DEFAULT_TARGET_NOTE_INDICES } from "@patryk/instrument/theory";

import { GlassLens } from "@/components/GlassLens";
import { displayOf, PackageSurface } from "@/components/PackageSurface";
import {
  type BoardSlots,
  followingPoint,
  type FretboardState,
  type FretPoint,
  type PlayedLoop,
  type WindowId,
} from "@/core";
import { usePlayerStore } from "@/hooks";

const FretboardBoard = lazy(() =>
  import("../FretboardBoard").then((m) => ({ default: m.FretboardBoard })),
);

const PianoBoard = lazy(() => import("../PianoBoard").then((m) => ({ default: m.PianoBoard })));

interface BoardStageProps {
  instrument: WindowId;
  leaving: boolean;
  slots: BoardSlots;
  points: FretPoint[];
  loop: PlayedLoop | null;
  preview: FretboardState | null;
  chordPreviewed: boolean;
}

export function BoardStage({
  instrument,
  leaving,
  slots,
  points,
  loop,
  preview,
  chordPreviewed,
}: BoardStageProps) {
  const fullLook = usePlayerStore((s) => s.global.performance === "full");
  const framesAhead = usePlayerStore((s) => s.global.targetsAhead && s.playing);
  const Board = instrument === "fretboard" ? FretboardBoard : PianoBoard;
  return (
    <PackageSurface>
      {instrument === "fretboard" && fullLook ? <GlassLens shape="bar" /> : null}
      <div className="ytloop-slots">
        {slots.ids.map((id, slot) => {
          const front = slot === slots.front;
          if (id === undefined || (leaving && !front)) return null;
          const point = points.find((p) => p.id === id) ?? null;
          const previewed = front ? preview : null;
          const state = previewed ?? point?.state ?? null;
          const framed = framesAhead ? followingPoint(points, id, loop) : point;
          const framedState = previewed ?? framed?.state ?? null;
          const targets =
            front && chordPreviewed
              ? "all"
              : (framedState?.targetNoteIndices ?? DEFAULT_TARGET_NOTE_INDICES);
          return (
            <div
              key={slot}
              className="ytloop-slot"
              data-standby={front ? undefined : true}
              data-role={displayOf(state)?.role}
              aria-hidden={front ? undefined : true}
            >
              <Suspense fallback={null}>
                <Board point={point} preview={previewed} framed={framed} targets={targets} />
              </Suspense>
            </div>
          );
        })}
      </div>
    </PackageSurface>
  );
}
