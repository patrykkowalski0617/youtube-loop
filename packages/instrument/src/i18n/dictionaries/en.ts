export const en = {
  dial: {
    modeLabels: {
      ionian: "Major (Ionian)",
      dorian: "Dorian",
      phrygian: "Phrygian",
      lydian: "Lydian",
      mixolydian: "Mixolydian",
      aeolian: "Minor (Aeolian)",
      locrian: "Locrian",
    },
  },
} as const;

type WidenLeaves<T> = {
  [K in keyof T]: T[K] extends string
    ? string
    : WidenLeaves<T[K]>;
};

export type Dictionary = WidenLeaves<typeof en>;
