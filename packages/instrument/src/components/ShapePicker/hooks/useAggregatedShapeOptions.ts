import { useMemo } from "react";

import type { GuitarShapeDataKey } from "#data";

interface ShapeListOption {
  value: string;
  guitarShapeDataKey: GuitarShapeDataKey;
  semitoneOffsetFromMajorRoot: number;
  labelRootNote: string;
  labelShapeName: string;
}

export interface ShapeDisplayOption {
  key: string;
  value: string;
  members: ShapeListOption[];
  warningMark?: string;
}

export const useAggregatedShapeOptions = <T extends ShapeListOption>(
  options: T[],
  duplicateMarks: Map<string, string>,
  aggregate: boolean,
): ShapeDisplayOption[] =>
  useMemo(() => {
    if (!aggregate) {
      return options.map((option) => ({
        key: option.value,
        value: option.value,
        members: [option],
        warningMark: duplicateMarks.get(option.value),
      }));
    }

    const result: ShapeDisplayOption[] = [];
    const groupByMark = new Map<string, ShapeDisplayOption>();

    options.forEach((option) => {
      const mark = duplicateMarks.get(option.value);
      if (!mark) {
        result.push({
          key: option.value,
          value: option.value,
          members: [option],
        });
        return;
      }

      const existing = groupByMark.get(mark);
      if (existing) {
        existing.members.push(option);
        return;
      }

      const group: ShapeDisplayOption = {
        key: option.value,
        value: option.value,
        members: [option],
      };
      groupByMark.set(mark, group);
      result.push(group);
    });

    return result;
  }, [options, duplicateMarks, aggregate]);
