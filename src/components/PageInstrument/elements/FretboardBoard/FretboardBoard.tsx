import { useState } from "react";

import {
  createFretboardController,
  DEFAULT_WOOD_TEXTURE,
  getTargetPaint,
  GuitarFretboard,
} from "@patryk/instrument/fretboard";

import { GlassLens } from "@/components/GlassLens";
import { PackageSurface } from "@/components/PackageSurface";
import {
  boardStateOf,
  FULL_NECK,
  withNoteToggled,
  withTargetToggled,
} from "@/components/PackageSurface";
import { type FretboardState, type FretPoint } from "@/core";
import { useLanguage, usePlayerStore } from "@/hooks";
import { setPointState } from "@/player";
import { usePickerStore } from "@/store";

import { useDraggedRange } from "./hooks";

interface FretboardBoardProps {
  point: FretPoint | null;
  preview: FretboardState | null;
}

export function FretboardBoard({ point, preview }: FretboardBoardProps) {
  const language = useLanguage();
  const showIntervals = usePlayerStore((s) => s.global.showIntervals);
  const [controller] = useState(createFretboardController);
  const chordPreviewed = usePickerStore((s) => s.open?.kind === "chord" && s.preview !== null);
  const state = preview ?? point?.state ?? null;
  const board = boardStateOf(state);
  const shownRange = state?.range ?? FULL_NECK;
  const paint = getTargetPaint(
    board,
    shownRange,
    chordPreviewed ? "all" : state?.targetNoteIndices,
  );
  const saved = preview ? null : (point?.state ?? null);
  const save = (next: FretboardState | null): void => {
    if (point && next) setPointState(point.id, next);
  };
  const { draft, drag } = useDraggedRange((range) => {
    if (point && state) setPointState(point.id, { ...state, range });
  });
  return (
    <PackageSurface>
      <GlassLens shape="bar" />
      <GuitarFretboard
        controller={controller}
        state={board}
        range={draft ?? shownRange}
        marks={{ paint }}
        editable={saved !== null}
        noteEditing={saved !== null}
        shapeSelector={false}
        positionStrip="pucks"
        rangePlate
        showIntervals={showIntervals}
        language={language}
        woodTexture={chrome.runtime.getURL(DEFAULT_WOOD_TEXTURE)}
        events={{
          onRangeChange: drag,
          onNoteToggle: ({ pitchClass }, action) => {
            if (saved && pitchClass !== null) save(withNoteToggled(saved, pitchClass, action));
          },
          onTargetToggle: ({ sharpNoteName }) => {
            if (saved && sharpNoteName) save(withTargetToggled(saved, sharpNoteName));
          },
        }}
      />
    </PackageSurface>
  );
}
