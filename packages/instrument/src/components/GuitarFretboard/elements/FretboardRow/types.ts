import type { StringValidIndex } from "#data";
import type { GeneratedShape } from "../../hooks";

export interface FretboardRowProps {
  stringIndex: StringValidIndex;
  rowNotes: GeneratedShape[];
}

