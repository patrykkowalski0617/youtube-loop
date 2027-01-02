import { type PointerEvent } from "react";

import { ChordDial } from "@patryk/instrument/dial";

import { PackageSurface } from "@/components/PackageSurface";
import {
  chordKeyOf,
  DEFAULT_MODE,
  musicKeyOf,
  signatureOf,
  useSongCentre,
} from "@/components/PackageSurface";
import { useLanguage, usePlayerStore, usePointInForce } from "@/hooks";

interface ChordFaceProps {
  onFaceGrab: (event: PointerEvent<HTMLDivElement>) => void;
}

export function ChordFace({ onFaceGrab }: ChordFaceProps) {
  const language = useLanguage();
  const playing = usePlayerStore((s) => s.playing);
  const { point } = usePointInForce();
  const centre = useSongCentre();
  const musicKey = musicKeyOf(point?.state?.musicKey);
  const baseChordKey = chordKeyOf(point?.state?.baseChordKey);
  return (
    <PackageSurface>
      <ChordDial
        musicKey={centre && signatureOf(centre)}
        mode={centre?.mode ?? DEFAULT_MODE}
        chord={musicKey && baseChordKey ? { musicKey, baseChordKey } : null}
        plateShape="lobed"
        playing={playing}
        language={language}
        onFaceGrab={onFaceGrab}
      />
    </PackageSurface>
  );
}
