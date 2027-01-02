import type { PointerEvent } from "react";

import type {
  BaseChordDataKey,
  ChordRole,
  UnifiedMusicKeysDataKey,
} from "#data";
import type { Language } from "#i18n";
import type { DiatonicMode } from "#utils";

export interface DialChord {
  musicKey: UnifiedMusicKeysDataKey;
  baseChordKey: BaseChordDataKey;
}

export interface DialChip {
  slot: number;
  label: string;
  role: ChordRole;
}

export interface DialReading {
  mode: DiatonicMode;
  shift: number;
  tonic: string | null;
  chips: DialChip[];
  litSlot: number | null;
}

export type PlateShape = "round" | "lobed";

export type ChipRole = "glow" | "rim";

export interface ChordDialView extends DialReading {
  playing: boolean;
  certain: boolean;
  plateShape: PlateShape;
  chipRole: ChipRole;
  onFaceGrab: ((event: PointerEvent<HTMLDivElement>) => void) | undefined;
}

export interface ChordDialProps {
  musicKey: UnifiedMusicKeysDataKey | null;
  mode: DiatonicMode;
  chord?: DialChord | null;
  certain?: boolean;
  playing?: boolean;
  plateShape?: PlateShape;
  chipRole?: ChipRole;
  language?: Language;
  onFaceGrab?: (event: PointerEvent<HTMLDivElement>) => void;
}
