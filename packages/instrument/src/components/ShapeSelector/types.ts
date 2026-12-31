import type { Language } from "#i18n";
import type { FretboardShapeState } from "#components/GuitarFretboard/types";
import type { ShapePick } from "#components/ShapePicker/types";

export interface ShapeSelectorProps {
  state: FretboardShapeState;
  language?: Language;
  onShapePick?: (pick: ShapePick) => void;
}
