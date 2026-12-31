import { ENTRANCE } from "#components/ChordDial/constants";

export const lampDelays = (count: number, roll: () => number): number[] => {
  if (count === 0) return [];

  const lateIndex = Math.min(count - 1, Math.floor(roll() * count));

  return Array.from({ length: count }, (_, index) =>
    index === lateIndex ? ENTRANCE.lampLateDelay : 0,
  );
};
