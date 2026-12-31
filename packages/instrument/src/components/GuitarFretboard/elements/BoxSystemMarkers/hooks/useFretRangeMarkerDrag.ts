import { useMediaQuery } from "#hooks";
import { useSegmentRangeDrag } from "#components/ui";
import {
  MIN_FRET_RANGE_SPAN,
  numberOfFrets,
} from "#components/GuitarFretboard/constants";
import {
  useFretboardEvents,
  useFretboardRange,
} from "#components/GuitarFretboard/hooks";

export const useFretRangeMarkerDrag = () => {
  const { asked: intent, maxSpan } = useFretboardRange();
  const { onRangeChange } = useFretboardEvents();
  const isMobile = useMediaQuery("(max-width: 767px)");

  return useSegmentRangeDrag({
    range: { start: intent.start, end: intent.end - 1 },
    totalSegments: numberOfFrets,
    minSpan: MIN_FRET_RANGE_SPAN - 1,
    maxSpan: maxSpan == null ? undefined : maxSpan - 1,
    disableMove: isMobile,
    grabFromOutside: true,
    onChange: ({ start, end }) =>
      onRangeChange({ start, end: end + 1 }, "user"),
  });
};
