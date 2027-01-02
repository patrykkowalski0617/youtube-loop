import { type PointerEvent } from "react";

import { ChordDial } from "@patryk/instrument/dial";
import type { DiatonicMode } from "@patryk/instrument/theory";

import { PackageSurface } from "@/components/PackageSurface";
import { chordKeyOf, DEFAULT_MODE, musicKeyOf } from "@/components/PackageSurface";
import { scaleStateAt } from "@/core";
import { useLanguage, usePlayerStore, usePointInForce } from "@/hooks";

interface ChordFaceProps {
  onFaceGrab: (event: PointerEvent<HTMLDivElement>) => void;
}

export function ChordFace({ onFaceGrab }: ChordFaceProps) {
  const language = useLanguage();
  const playing = usePlayerStore((s) => s.playing);
  const { point, points, index } = usePointInForce();
  const scale = scaleStateAt(points, index);
  const musicKey = musicKeyOf(point?.state?.musicKey);
  const baseChordKey = chordKeyOf(point?.state?.baseChordKey);
  return (
    <PackageSurface>
      <ChordDial
        musicKey={musicKeyOf(scale?.musicKey)}
        mode={(scale?.mode as DiatonicMode | undefined) ?? DEFAULT_MODE}
        chord={musicKey && baseChordKey ? { musicKey, baseChordKey } : null}
        plateShape="lobed"
        playing={playing}
        language={language}
        onFaceGrab={onFaceGrab}
      />
    </PackageSurface>
  );
}
