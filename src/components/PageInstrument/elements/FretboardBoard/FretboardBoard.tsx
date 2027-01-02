import { memo, useState } from "react";

import {
  createFretboardController,
  DEFAULT_WOOD_TEXTURE,
  getTargetPaint,
  GuitarFretboard,
} from "@patryk/instrument/fretboard";
import { type TargetChoice } from "@patryk/instrument/theory";

import { boardStateOf, FULL_NECK } from "@/components/PackageSurface";
import { type FretboardState, type FretPoint } from "@/core";
import { extensionUrl } from "@/extension";
import { useLanguage, usePlayerStore } from "@/hooks";
import { setNeckRange, setPointState } from "@/player";
import { hoverPitch } from "@/store";
import { useBoardEditing, useHoveredPitch } from "../../hooks";

import { useDraggedRange } from "./hooks";

interface FretboardBoardProps {
  point: FretPoint | null;
  preview: FretboardState | null;
  framed: FretPoint | null;
  targets: TargetChoice;
}

export const FretboardBoard = memo(function FretboardBoard({
  point,
  preview,
  framed,
  targets,
}: FretboardBoardProps) {
  const language = useLanguage();
  const showIntervals = usePlayerStore((s) => s.global.showIntervals);
  const [controller] = useState(createFretboardController);
  const state = preview ?? point?.state ?? null;
  const board = boardStateOf(state);
  const sharedRange = usePlayerStore((s) => s.global.sharedRange);
  const neckRange = usePlayerStore((s) => s.global.neckRange);
  const shownRange = (sharedRange ? neckRange : state?.range) ?? FULL_NECK;
  const framedBoard = boardStateOf(preview ?? framed?.state ?? null);
  const paint = getTargetPaint(framedBoard, shownRange, targets);
  const editing = useBoardEditing(point, preview, framed, targets);
  const hoverNoteId = useHoveredPitch();
  const { draft, drag } = useDraggedRange(point?.id ?? null, (range) => {
    if (sharedRange) {
      setNeckRange(range);
      return true;
    }
    if (!point || !state) return false;
    setPointState(point.id, { ...state, range });
    return true;
  });
  return (
    <>
      <GuitarFretboard
        controller={controller}
        state={board}
        range={draft ?? shownRange}
        marks={{ paint, hoverNoteId }}
        editable={editing !== null}
        noteEditing={editing !== null}
        shapeSelector={false}
        positionStrip="pucks"
        rangePlate
        showIntervals={showIntervals}
        language={language}
        woodTexture={extensionUrl(DEFAULT_WOOD_TEXTURE)}
        events={{
          onRangeChange: drag,
          ...editing,
          onNoteHover: hoverPitch,
        }}
      />
    </>
  );
});
