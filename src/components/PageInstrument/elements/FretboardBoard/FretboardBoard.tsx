import { useState } from "react";

import {
  createFretboardController,
  DEFAULT_WOOD_TEXTURE,
  getTargetPaint,
  GuitarFretboard,
} from "@patryk/instrument/fretboard";
import { type TargetChoice } from "@patryk/instrument/theory";

import { GlassLens } from "@/components/GlassLens";
import { PackageSurface } from "@/components/PackageSurface";
import { boardStateOf, FULL_NECK } from "@/components/PackageSurface";
import { type FretboardState, type FretPoint } from "@/core";
import { useLanguage, usePlayerStore } from "@/hooks";
import { setPointState } from "@/player";
import { useBoardEditing } from "../../hooks";

import { useDraggedRange } from "./hooks";

interface FretboardBoardProps {
  point: FretPoint | null;
  preview: FretboardState | null;
  targets: TargetChoice;
}

export function FretboardBoard({ point, preview, targets }: FretboardBoardProps) {
  const language = useLanguage();
  const showIntervals = usePlayerStore((s) => s.global.showIntervals);
  const [controller] = useState(createFretboardController);
  const state = preview ?? point?.state ?? null;
  const board = boardStateOf(state);
  const shownRange = state?.range ?? FULL_NECK;
  const paint = getTargetPaint(board, shownRange, targets);
  const editing = useBoardEditing(point, preview);
  const { draft, drag } = useDraggedRange(point?.id ?? null, (range) => {
    if (!point || !state) return false;
    setPointState(point.id, { ...state, range });
    return true;
  });
  return (
    <PackageSurface>
      <GlassLens shape="bar" />
      <GuitarFretboard
        controller={controller}
        state={board}
        range={draft ?? shownRange}
        marks={{ paint }}
        editable={editing !== null}
        noteEditing={editing !== null}
        shapeSelector={false}
        positionStrip="pucks"
        rangePlate
        showIntervals={showIntervals}
        language={language}
        woodTexture={chrome.runtime.getURL(DEFAULT_WOOD_TEXTURE)}
        events={{
          onRangeChange: drag,
          ...editing,
        }}
      />
    </PackageSurface>
  );
}
