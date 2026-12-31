import type { BaseChordDataKey, GuitarShapeDataKey, UnifiedMusicKeysDataKey } from "#data";
import type { Language } from "#i18n";

export interface ShapePick {
  shapeKey: GuitarShapeDataKey;
  offset: number;
}

export interface ShapePickerProps {
  musicKey: UnifiedMusicKeysDataKey | null;
  baseChordKey: BaseChordDataKey | null;
  selected: ShapePick | null;
  aggregateDuplicates?: boolean;
  surface?: boolean;
  showTitle?: boolean;
  language?: Language;
  onShapePick?: (pick: ShapePick) => void;
  onShapePreview?: (pick: ShapePick | null) => void;
}
