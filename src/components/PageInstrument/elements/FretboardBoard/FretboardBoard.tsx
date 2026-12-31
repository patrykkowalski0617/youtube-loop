import { useState } from "react";

import {
  createFretboardController,
  DEFAULT_WOOD_TEXTURE,
  GuitarFretboard,
} from "@patryk/instrument/fretboard";

import { GlassLens } from "@/components/GlassLens";
import { PackageSurface } from "@/components/PackageSurface";
import { boardStateOf, FULL_NECK } from "@/components/PackageSurface";
import { type FretboardState, type FretPoint } from "@/core";
import { useLanguage, usePlayerStore } from "@/hooks";
import { setPointState } from "@/player";

import { useDraggedRange } from "./hooks";

interface FretboardBoardProps {
  point: FretPoint | null;
  preview: FretboardState | null;
}

export function FretboardBoard({ point, preview }: FretboardBoardProps) {
  const language = useLanguage();
  const showIntervals = usePlayerStore((s) => s.global.showIntervals);
  const [controller] = useState(createFretboardController);
  const state = preview ?? point?.state ?? null;
  const { draft, drag } = useDraggedRange((range) => {
    if (point && state) setPointState(point.id, { ...state, range });
  });
  return (
    <PackageSurface>
      <GlassLens shape="bar" />
      <GuitarFretboard
        controller={controller}
        state={boardStateOf(state)}
        range={draft ?? state?.range ?? FULL_NECK}
        editable={false}
        shapeSelector={false}
        positionStrip="pucks"
        rangePlate
        showIntervals={showIntervals}
        language={language}
        woodTexture={chrome.runtime.getURL(DEFAULT_WOOD_TEXTURE)}
        events={{ onRangeChange: drag }}
      />
    </PackageSurface>
  );
}
