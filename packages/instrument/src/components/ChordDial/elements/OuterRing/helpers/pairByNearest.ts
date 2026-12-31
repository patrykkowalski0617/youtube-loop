import { DIAL_POSITIONS } from "#components/ChordDial/constants";

const circularDistance = (from: number, to: number) => {
  const raw = Math.abs(from - to) % DIAL_POSITIONS;

  return Math.min(raw, DIAL_POSITIONS - raw);
};

export const pairByNearest = (
  from: number[],
  to: number[],
): Map<number, number> => {
  const candidates = from
    .flatMap((origin) =>
      to.map((target) => ({
        origin,
        target,
        distance: circularDistance(origin, target),
      })),
    )
    .sort((a, b) => a.distance - b.distance || a.origin - b.origin);

  const paired = new Map<number, number>();
  const taken = new Set<number>();

  for (const { origin, target } of candidates) {
    if (paired.has(origin) || taken.has(target)) continue;

    paired.set(origin, target);
    taken.add(target);
  }

  return paired;
};
