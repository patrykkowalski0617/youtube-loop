import type { FretboardCoordinate, SharpNoteName } from "#data";
import type { NoteRole } from "#utils";
import type { RunTone, SegmentRange } from "#types";
import type { ShapePick } from "#components/ShapePicker/types";

import type { FretboardTheme } from "./colors";
import type { BrickGridInput } from "./helpers/computeBrickGrid";
import type { GeneratedShape } from "./helpers/generateShapeGrid";

export interface NoteBufferPayload {
  grid: GeneratedShape[][];
  paint: Paint;
  hiddenKeys: ReadonlySet<string>;
  baseChordKeys: ReadonlySet<string>;
  playableChordKeys: ReadonlySet<string>;
  duplicateNoteId: string | null;
}

export interface FretboardRangeView {
  asked: SegmentRange;
  shown: SegmentRange;
  played: SegmentRange;
  maxSpan: number | null;
  rangeLocked: boolean;
  positions: readonly FretboardPosition[];
}

export interface FretboardPosition {
  start: number;
  label: string;
}

export interface FretboardDisplayView {
  visibleStrings: readonly number[];
  showIntervals: boolean;
  isPlaying: boolean;
  editable: boolean;
  shapeHidden: boolean;
  fingeringVariant: number | null;
  noteEditing: boolean;
}

export interface FretboardViewProps {
  range: SegmentRange;
  shownRange?: SegmentRange;
  playedRange?: SegmentRange;
  maxSpan?: number | null;
  visibleStrings?: readonly number[];
  showIntervals?: boolean;
  isPlaying?: boolean;
  rangeLocked?: boolean;
  positions?: readonly FretboardPosition[];
  editable?: boolean;
  shapeHidden?: boolean;
  fingeringVariant?: number | null;
  noteEditing?: boolean;
}

export interface FretboardShapeState extends BrickGridInput {
  customShapePitchClasses?: number[] | null;
}

export type NoteTone = "start" | "target" | RunTone;

export interface PlayingNote {
  coordinate: FretboardCoordinate | null;
  tone: NoteTone | null;
}

interface PaintArrow {
  tone: NoteTone;
  up: boolean;
}

export interface CellPaint {
  tone: NoteTone;
  second?: NoteTone;
  arrow?: PaintArrow;
  role?: NoteRole;
}

export type Paint = ReadonlyMap<string, CellPaint>;

export interface FretboardMarks {
  paint: Paint;
  lockedNoteIds: readonly string[];
  hoverNoteId: string | null;
}

type RangeChangeCause = "user" | "fit";

export interface FretboardNote {
  coordinate: FretboardCoordinate;
  noteId: string;
  sharpNoteName: SharpNoteName | null;
  pitchClass: number | null;
}

export interface FretboardEvents {
  onRangeChange?: (range: SegmentRange, cause: RangeChangeCause) => void;
  onMaxSpanChange?: (maxSpan: number | null) => void;
  onVisibleStringsChange?: (strings: number[]) => void;
  onNoteHover?: (noteId: string | null) => void;
  onNotePress?: (note: FretboardNote) => void;
  onNoteToggle?: (note: FretboardNote, action: "enable" | "disable") => void;
  onTargetToggle?: (note: FretboardNote) => void;
  onPositionPress?: (start: number) => void;
  onShapePick?: (pick: ShapePick) => void;
}

export interface FretboardLook {
  theme?: FretboardTheme;
  woodTexture?: string;
}
