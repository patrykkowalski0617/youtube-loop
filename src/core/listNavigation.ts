export const steppedIndex = (index: number, step: number, length: number): number =>
  (index + step + length) % length;
