import {
  GUITAR_SHAPES,
  type GuitarShapeDataKey,
  UNIFIED_MUSIC_KEYS,
  type UnifiedMusicKeysDataKey,
} from "#data";
import { getEnharmonicNoteName } from "./getEnharmonicNoteName";
import { getNotes } from "./getNotes";
import { itemAt } from "./itemAt";

interface GetShapeNameProps {
  guitarShapeDataKey: GuitarShapeDataKey;
  unifiedMusicKeysDataKey: UnifiedMusicKeysDataKey;
  semitoneOffsetFromMajorRoot: number;
}

const abbreviateShapeLabel = (label: string | undefined) =>
  label?.replace(/Arpeggio/g, "Arp").replace(/Pentatonic/g, "Pent");

export const getGuitarShapeName = ({
  guitarShapeDataKey,
  unifiedMusicKeysDataKey,
  semitoneOffsetFromMajorRoot,
}: GetShapeNameProps) => {
  const guitarShape = GUITAR_SHAPES[guitarShapeDataKey];
  const musicKeyOffset =
    UNIFIED_MUSIC_KEYS[unifiedMusicKeysDataKey].semitonOffsetFromC;
  const totalOffset = musicKeyOffset + semitoneOffsetFromMajorRoot;
  const notes = getNotes({ length: 24 });

  const guitarShapeType = guitarShape?.type;
  const guitarShapeLabel = abbreviateShapeLabel(guitarShape?.label);
  const guitarShapeNoteName = getEnharmonicNoteName(
    itemAt(notes, totalOffset),
    unifiedMusicKeysDataKey,
  );

  return { guitarShapeNoteName, guitarShapeLabel, guitarShapeType };
};
