import type { PointerEvent } from "react";

import type { BaseChordDataKey, UnifiedMusicKeysDataKey } from "#data";
import type { Language } from "#i18n";
import type { DiatonicMode } from "#utils";

export interface ShiftLabels {
  outerNoteLabelsMajor: Record<number, string>;
  outerNoteLabelsMinor: Record<number, string>;
  farNotelabelsMajor: Record<number, string>;
  farNoteLabelsMinor: Record<number, string>;
}

export interface ChordDialPick {
  musicKey: UnifiedMusicKeysDataKey;
  baseChordKey: BaseChordDataKey;
  mode: DiatonicMode;
}

export interface ChordDialEvents {
  onChordPick?: (pick: ChordDialPick) => void;
  onChordPreview?: (pick: ChordDialPick | null) => void;
  onModeChange?: (mode: DiatonicMode) => void;
  onFaceGrab?: (event: PointerEvent<HTMLDivElement>) => void;
}

export type PlateShape = "round" | "lobed";

export type ChipRole = "glow" | "rim";

export interface ChordDialView {
  musicKey: UnifiedMusicKeysDataKey | null;
  mode: DiatonicMode;
  showDiatonicModes: boolean;
  faceGrabbable: boolean;
  plateShape: PlateShape;
  chipRole: ChipRole;
  selectedChord: BaseChordDataKey | null;
}

export interface ChordDialProps extends Omit<
  ChordDialView,
  | "showDiatonicModes"
  | "faceGrabbable"
  | "plateShape"
  | "chipRole"
  | "selectedChord"
> {
  showDiatonicModes?: boolean;
  plateShape?: PlateShape;
  chipRole?: ChipRole;
  selectedChord?: BaseChordDataKey | null;
  language?: Language;
  events?: ChordDialEvents;
}
