import { FULL_CHORD_STACK_SIZE, getChordStack } from "./getChordStack";
import { itemAt } from "./itemAt";
import { mod12 } from "./mod12";

const TENSION_NAMES = [
  "1",
  "b9",
  "9",
  "#9",
  "3",
  "11",
  "#11",
  "5",
  "b13",
  "13",
  "b7",
  "7",
];

const CORE_DEGREE_NUMBERS = [1, 3, 5, 7];
const CORE_MAJOR_STACK = [0, 4, 7, 11];

const accidentalOf = (deviation: number): string =>
  deviation < 0 ? "b".repeat(-deviation) : "#".repeat(deviation);

export const getIntervalNames = (
  scaleTemplate: number[],
): Map<number, string> => {
  const names = new Map(
    TENSION_NAMES.map((name, semitone) => [semitone, name]),
  );

  getChordStack(scaleTemplate, FULL_CHORD_STACK_SIZE)
    .slice(0, CORE_DEGREE_NUMBERS.length)
    .forEach((semitone, position) =>
      names.set(
        mod12(semitone),
        `${accidentalOf(semitone - itemAt(CORE_MAJOR_STACK, position))}${CORE_DEGREE_NUMBERS[position]}`,
      ),
    );

  return names;
};
