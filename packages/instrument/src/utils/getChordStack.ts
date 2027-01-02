import { itemAt } from "./itemAt";
import { mod12 } from "./mod12";

const THIRD_STEPS = [3, 4];

export const FULL_CHORD_STACK_SIZE = 7;

export const getChordStack = (
  scaleTemplate: number[],
  size: number,
): number[] => {
  const scalePitchClasses = new Set(scaleTemplate.map(mod12));

  const walk = (stack: number[]): number[] | null => {
    if (stack.length === size) return stack;

    const used = new Set(stack.map(mod12));

    for (const step of THIRD_STEPS) {
      const next = itemAt(stack, stack.length - 1) + step;
      const pitchClass = mod12(next);
      if (!scalePitchClasses.has(pitchClass) || used.has(pitchClass)) continue;

      const found = walk([...stack, next]);
      if (found) return found;
    }

    return null;
  };

  return walk([0]) ?? [];
};
