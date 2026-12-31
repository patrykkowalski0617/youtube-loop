import { useMemo } from "react";

import type { BaseChordDataKey, GuitarShapeDataKey, UnifiedMusicKeysDataKey } from "#data";
import { calculateMatrixData } from "#utils";

interface ShapeOption {
  value: string;
  guitarShapeDataKey: GuitarShapeDataKey;
  semitoneOffsetFromMajorRoot: number;
}

export const useIntervalFilteredShapes = <T extends ShapeOption>(
  options: T[] | undefined,
  unifiedMusicKeysDataKey: UnifiedMusicKeysDataKey | null,
  baseChordDataKey: BaseChordDataKey | null,
): {
  filtered: T[];
  duplicateMarks: Map<string, string>;
} => {
  return useMemo(() => {
    if (!options || !unifiedMusicKeysDataKey || !baseChordDataKey) {
      return {
        filtered: [] as T[],
        duplicateMarks: new Map<string, string>(),
      };
    }

    const withNoteKeys = options.map((option) => {
      const data = calculateMatrixData(
        unifiedMusicKeysDataKey,
        baseChordDataKey,
        option.guitarShapeDataKey,
        option.semitoneOffsetFromMajorRoot,
      );

      const noteKey = [
        ...new Set(
          data.guitarShapeIndices
            .map((i) => data.sharpNoteNames[i])
            .filter(Boolean),
        ),
      ]
        .sort()
        .join(",");

      return { option, noteKey };
    });

    const noteKeyToValues = withNoteKeys.reduce<Map<string, string[]>>(
      (acc, { noteKey, option }) =>
        acc.set(noteKey, [...(acc.get(noteKey) ?? []), option.value]),
      new Map(),
    );

    const duplicateGroups = [...noteKeyToValues.values()].filter(
      (values) => values.length > 1,
    );

    const duplicateMarks = duplicateGroups.reduce<Map<string, string>>(
      (acc, values, i) => {
        const label = duplicateGroups.length === 1 ? "!" : String(i + 1);
        values.forEach((v) => acc.set(v, label));
        return acc;
      },
      new Map(),
    );

    return {
      filtered: withNoteKeys.map(({ option }) => option),
      duplicateMarks,
    };
  }, [options, unifiedMusicKeysDataKey, baseChordDataKey]);
};
