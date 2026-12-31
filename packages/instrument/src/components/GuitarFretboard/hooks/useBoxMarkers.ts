import { BOX_POSITIONS, UNIFIED_MUSIC_KEYS, type UnifiedMusicKeysDataKey } from "#data";
import type { SegmentRange } from "#types";

export const useBoxMarkers = (
  range: SegmentRange,
  unifiedMusicKeysDataKey: UnifiedMusicKeysDataKey | null,
) => {
  const unifiedMusicKey = unifiedMusicKeysDataKey
    ? UNIFIED_MUSIC_KEYS[unifiedMusicKeysDataKey]
    : null;

  const allBoxes = (() => {
    if (!unifiedMusicKey) return [];

    const offset = unifiedMusicKey.semitonOffsetFromC;

    return BOX_POSITIONS.flatMap((s) =>
      [-24, -12, 0, 12, 24]
        .map((octaveOffset) => ({
          ...s,
          baseFretIndex: s.baseFretIndex + offset + octaveOffset,
        }))
        .filter((s) => s.baseFretIndex >= 0 && s.baseFretIndex <= 24),
    );
  })();

  const inRangeBoxes = allBoxes.filter(
    ({ baseFretIndex }) =>
      baseFretIndex >= range.start && baseFretIndex < range.end,
  );

  return { allBoxes, inRangeBoxes };
};
