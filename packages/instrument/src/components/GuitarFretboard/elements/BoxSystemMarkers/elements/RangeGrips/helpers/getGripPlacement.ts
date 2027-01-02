import { numberOfFrets } from "#components/GuitarFretboard/constants";
import { fretboardRPadding } from "#components/GuitarFretboard/constants";
import { STRIP_PADDING_LEFT } from "#components/GuitarFretboard/elements/BoxSystemMarkers/constants";

const cells = (count: number) =>
  `(100% - ${STRIP_PADDING_LEFT} - ${fretboardRPadding}) * ${count} / ${numberOfFrets}`;

export const getGripsPlacement = (start: number, span: number) => ({
  left: `calc(${STRIP_PADDING_LEFT} + ${cells(start)})`,
  width: `calc(${cells(span)})`,
});

export const getMoveGripPlacement = (span: number) => ({
  left: `${(Math.floor(span / 2) / span) * 100}%`,
});
