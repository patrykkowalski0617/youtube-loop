import { markColor, runToneColor } from "#components/ui";
import type { CellPaint, NoteTone } from "#components/GuitarFretboard/types";

interface SplitArrow {
  color: string;
  pointsUp: boolean;
}

export interface SplitTones {
  topColor: string;
  bottomColor: string;
  arrow: SplitArrow | null;
}

export const frameColor: Record<NoteTone, string> = {
  ...runToneColor,
  ...markColor,
};

export const splitTones = ({
  tone,
  second,
  arrow,
}: CellPaint): SplitTones | null => {
  if (!second) return null;
  if (!arrow)
    return {
      topColor: frameColor[tone],
      bottomColor: frameColor[second],
      arrow: null,
    };

  const nextColor = frameColor[arrow.tone];
  const heldColor = frameColor[arrow.tone === tone ? second : tone];
  const drawn = { color: nextColor, pointsUp: arrow.up };

  return arrow.up
    ? { topColor: nextColor, bottomColor: heldColor, arrow: drawn }
    : { topColor: heldColor, bottomColor: nextColor, arrow: drawn };
};
