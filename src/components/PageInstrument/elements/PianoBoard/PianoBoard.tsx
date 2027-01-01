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
  targets: TargetChoice;
}

export const PianoBoard = memo(function PianoBoard({ point, preview, targets }: PianoBoardProps) {
  const editing = useBoardEditing(point, preview);
  const shown = preview ?? point?.state ?? null;
  const showIntervals = usePlayerStore((s) => s.global.showIntervals);
  const state = useMemo(() => boardStateOf(shown), [shown]);
  return (
    <>
      <Piano
        state={state}
        showIntervals={showIntervals}
        targetNoteIndices={targets}
        noteEditing={editing !== null}
        showCandidates={editing !== null}
        events={editing ?? undefined}
      />
    </>
  );
});
