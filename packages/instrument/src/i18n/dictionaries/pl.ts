import type { Dictionary } from "./en";

export const pl: Dictionary = {
  common: {
    and: "i",
  },
  dial: {
    borrowedChords: "Pożyczone",
    chordsInKey: "Z tonacji",
    chooseShape: "Wybierz kształt",
    modeLabels: {
      ionian: "Dur (Ionian)",
      dorian: "Dorian",
      phrygian: "Phrygian",
      lydian: "Lydian",
      mixolydian: "Mixolydian",
      aeolian: "Moll (Aeolian)",
      locrian: "Locrian",
    },
    functionFeeling: (description: string) =>
      `Charakter funkcji: ${description}`,
    functionFeelings: {
      positiveResolution: "Pozytywne rozwiązanie",
      bluesResolution: "Bluesowe rozwiązanie",
      melancholicMotion: "Melancholijny ruch",
      positiveMotion: "Pozytywny ruch",
      bluesMotion: "Bluesowy ruch",
      tensionToPositiveResolution: "Napięcie do pozytywnego rozwiązania",
      melancholicResolution: "Melancholijne rozwiązanie",
      melancholicResolutionWithColor: "Melancholijne rozwiązanie z barwą",
      melancholicTension: "Melancholijne napięcie",
      melancholicTensionToResolution:
        "Melancholijne napięcie do melancholijnego rozwiązania",
      dorianResolution: "Jasne molowe rozwiązanie",
      dorianLift: "Charakterystyczne doryckie rozjaśnienie (durowe IV)",
      phrygianResolution: "Mroczne, posępne rozwiązanie",
      phrygianCadence: "Napięcie kadencji frygijskiej (♭II)",
      lydianResolution: "Unoszące się, świetliste rozwiązanie",
      lydianBrightness: "Charakterystyczna lidyjska jasność (II)",
      mixolydianResolution: "Ciepłe, bluesowe rozwiązanie",
      mixolydianCadence: "Charakterystyczna kadencja miksolidyjska (♭VII)",
      mixolydianPlagal: "Bluesowy ruch plagalny (IV)",
      locrianCenter: "Niestabilne, niespokojne centrum",
      locrianMotion: "Kruchy modalny ruch",
      modalColor: "Modalna barwa",
      modalSubdominant: "Modalny ruch subdominanty",
      weakDominant: "Słaba, nierozwiązana dominanta",
      modalTension: "Modalne napięcie",
    },
  },
  noteRoles: {
    perfectConsonance: "konsonans dosk.",
    guideTone: "dźwięk prow.",
    color: "kolor",
    warn: "avoid note",
  },
  shapeSelector: {
    change: (shape: string) => `Zmień kształt: ${shape}`,
    close: "Zamknij",
    custom: "Własny kształt",
  },
  shapePicker: {
    duplicateGeneric:
      "Ten kształt zawiera te same dźwięki co inny kształt na liście.",
    duplicateNamed: (list: string) =>
      `Ten kształt zawiera te same dźwięki co ${list}.`,
  },
};
