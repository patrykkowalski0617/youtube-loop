export const en = {
  common: {
    and: "and",
  },
  dial: {
    borrowedChords: "Borrowed",
    chordsInKey: "In key",
    chooseShape: "Choose shape",
    modeLabels: {
      ionian: "Major (Ionian)",
      dorian: "Dorian",
      phrygian: "Phrygian",
      lydian: "Lydian",
      mixolydian: "Mixolydian",
      aeolian: "Minor (Aeolian)",
      locrian: "Locrian",
    },
    functionFeeling: (description: string) =>
      `Function feeling: ${description}`,
    functionFeelings: {
      positiveResolution: "Positive resolution",
      bluesResolution: "Blues resolution",
      melancholicMotion: "Melancholic motion",
      positiveMotion: "Positive motion",
      bluesMotion: "Blues motion",
      tensionToPositiveResolution: "Tension to positive resolution",
      melancholicResolution: "Melancholic resolution",
      melancholicResolutionWithColor: "Melancholic resolution with color",
      melancholicTension: "Melancholic tension",
      melancholicTensionToResolution:
        "Melancholic tension to melancholic resolution",
      dorianResolution: "Bright minor resolution",
      dorianLift: "Signature Dorian lift (major IV)",
      phrygianResolution: "Dark, brooding resolution",
      phrygianCadence: "Phrygian cadence tension (♭II)",
      lydianResolution: "Floating, luminous resolution",
      lydianBrightness: "Signature Lydian brightness (II)",
      mixolydianResolution: "Warm, bluesy resolution",
      mixolydianCadence: "Signature Mixolydian cadence (♭VII)",
      mixolydianPlagal: "Bluesy plagal motion (IV)",
      locrianCenter: "Unstable, restless center",
      locrianMotion: "Fragile modal motion",
      modalColor: "Modal color tone",
      modalSubdominant: "Modal subdominant motion",
      weakDominant: "Weak, unresolved dominant",
      modalTension: "Modal tension",
    },
  },
  noteRoles: {
    perfectConsonance: "perfect cons.",
    guideTone: "guide tone",
    color: "color",
    warn: "avoid note",
  },
  shapeSelector: {
    change: (shape: string) => `Change shape: ${shape}`,
    close: "Close",
    custom: "Custom shape",
  },
  shapePicker: {
    duplicateGeneric:
      "This shape contains the same notes as another shape in the list.",
    duplicateNamed: (list: string) =>
      `This shape contains the same notes as ${list}.`,
  },
} as const;

type WidenLeaves<T> = {
  [K in keyof T]: T[K] extends string
    ? string
    : T[K] extends (...args: infer A) => string
      ? (...args: A) => string
      : WidenLeaves<T[K]>;
};

export type Dictionary = WidenLeaves<typeof en>;
