import { memo, useMemo } from "react";

import { Piano } from "@patryk/instrument/piano";
import { type TargetChoice } from "@patryk/instrument/theory";

import { boardStateOf } from "@/components/PackageSurface";
import { type FretboardState, type FretPoint } from "@/core";
import { usePlayerStore } from "@/hooks";
import { useBoardEditing } from "../../hooks";

interface PianoBoardProps {
  point: FretPoint | null;
  preview: FretboardState | null;
  framed: FretPoint | null;
  targets: TargetChoice;
}

export const PianoBoard = memo(function PianoBoard({
  point,
  preview,
  framed,
  targets,
}: PianoBoardProps) {
  const editing = useBoardEditing(point, preview, framed, targets);
  const framedState = preview ?? framed?.state ?? null;
  const shown = preview ?? point?.state ?? null;
  const showIntervals = usePlayerStore((s) => s.global.showIntervals);
  const state = useMemo(() => boardStateOf(shown), [shown]);
  const targetState = useMemo(() => boardStateOf(framedState), [framedState]);
  return (
    <>
      <Piano
        state={state}
        targetState={targetState}
        showIntervals={showIntervals}
        targetNoteIndices={targets}
        noteEditing={editing !== null}
        showCandidates={editing !== null}
        events={editing ?? undefined}
      />
    </>
  );
});
