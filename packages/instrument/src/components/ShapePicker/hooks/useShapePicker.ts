import { useMemo } from "react";

import { getSortedShapeOptions } from "#utils";

import { getShapePick } from "../helpers";
import type { ShapePickerProps } from "../types";
import { useAggregatedShapeOptions } from "./useAggregatedShapeOptions";
import { useDuplicateShapeMessages } from "./useDuplicateShapeMessages";
import { useIntervalFilteredShapes } from "./useIntervalFilteredShapes";

export const useShapePicker = ({
  musicKey,
  baseChordKey,
  selected,
  aggregateDuplicates = false,
  onShapePick,
}: ShapePickerProps) => {
  const options = useMemo(
    () => getSortedShapeOptions(musicKey, baseChordKey),
    [musicKey, baseChordKey],
  );

  const { filtered, duplicateMarks } = useIntervalFilteredShapes(
    options,
    musicKey,
    baseChordKey,
  );

  const duplicateMessages = useDuplicateShapeMessages(filtered, duplicateMarks);

  const aggregated = useAggregatedShapeOptions(
    filtered,
    duplicateMarks,
    aggregateDuplicates,
  );

  const displayOptions = useMemo(
    () =>
      aggregated.map((option) => ({
        ...option,
        isSelected:
          selected !== null &&
          option.members.some(
            (member) =>
              member.guitarShapeDataKey === selected.shapeKey &&
              member.semitoneOffsetFromMajorRoot === selected.offset,
          ),
      })),
    [aggregated, selected],
  );

  const handleSelectShape = (value: string) =>
    onShapePick?.(getShapePick(value));

  return { displayOptions, duplicateMessages, handleSelectShape };
};
