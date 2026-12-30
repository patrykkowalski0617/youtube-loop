import { useState } from "react";

import { ChordDial } from "@patryk/fretboard/dial";
import type { DiatonicMode } from "@patryk/fretboard/theory";

import { PackageSurface } from "@/components/PackageSurface";
import { DEFAULT_MODE, musicKeyOf, stateOfPick } from "@/components/PackageSurface";
import { type FretPoint } from "@/core";
import { useLanguage } from "@/hooks";
import { setPointState } from "@/player";

interface ChordEditorProps {
  point: FretPoint;
  keyInForce: string | null;
}

export function ChordEditor({ point, keyInForce }: ChordEditorProps) {
  const language = useLanguage();
  const [turnedMode, setTurnedMode] = useState<DiatonicMode | null>(null);
  const { state } = point;
  const savedMode = state?.mode as DiatonicMode | undefined;
  return (
    <PackageSurface>
      <ChordDial
        musicKey={musicKeyOf(keyInForce ?? undefined)}
        mode={turnedMode ?? savedMode ?? DEFAULT_MODE}
        showDiatonicModes
        language={language}
        events={{
          onChordPick: (pick) => {
            setPointState(point.id, stateOfPick(pick, state?.range ?? null));
          },
          onModeChange: setTurnedMode,
        }}
      />
    </PackageSurface>
  );
}
