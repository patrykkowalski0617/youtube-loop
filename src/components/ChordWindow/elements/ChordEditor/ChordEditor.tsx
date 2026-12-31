import { type PointerEvent, useState } from "react";

import { ChordDial } from "@patryk/instrument/dial";
import type { DiatonicMode } from "@patryk/instrument/theory";

import { PackageSurface } from "@/components/PackageSurface";
import { DEFAULT_MODE, musicKeyOf, stateOfPick } from "@/components/PackageSurface";
import { type FretPoint } from "@/core";
import { useLanguage } from "@/hooks";
import { setChordHere } from "@/player";

interface ChordEditorProps {
  point: FretPoint | null;
  keyInForce: string | null;
  onFaceGrab: (event: PointerEvent<HTMLDivElement>) => void;
}

export function ChordEditor({ point, keyInForce, onFaceGrab }: ChordEditorProps) {
  const language = useLanguage();
  const [turnedMode, setTurnedMode] = useState<DiatonicMode | null>(null);
  const state = point?.state ?? null;
  const savedMode = state?.mode as DiatonicMode | undefined;
  return (
    <PackageSurface>
      <ChordDial
        musicKey={musicKeyOf(keyInForce ?? undefined)}
        mode={turnedMode ?? savedMode ?? DEFAULT_MODE}
        plateShape="lobed"
        showDiatonicModes
        language={language}
        events={{
          onChordPick: (pick) => {
            setChordHere(point?.id ?? null, stateOfPick(pick, state?.range ?? null));
          },
          onModeChange: setTurnedMode,
          onFaceGrab,
        }}
      />
    </PackageSurface>
  );
}
