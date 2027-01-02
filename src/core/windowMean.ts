const REACH_SLOTS = 24;

export function meanAround(values: number[], reach: number): (slot: number) => number {
  const sums = [0];
  values.forEach((value, i) => sums.push((sums[i] ?? 0) + value));
  return (slot) => {
    const from = Math.max(0, slot - reach);
    const to = Math.min(values.length, slot + reach + 1);
    return ((sums[to] ?? 0) - (sums[from] ?? 0)) / (to - from);
  };
}

export const windowMean = (values: number[]): ((slot: number) => number) =>
  meanAround(values, REACH_SLOTS);
