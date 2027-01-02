import { type ChordDictionary, type ChordOdds, labelScores } from "./chordChain";
import { CHORD_CLASSES, chordClassOf } from "./chordClasses";

const LEAST_EVIDENCE = -8;

export interface BeatEvidence {
  labels: Float64Array;
  classes: Float64Array;
}

export function beatEvidence(
  beats: number[],
  odds: ChordOdds,
  dictionary: ChordDictionary,
): BeatEvidence[] {
  const classOf = dictionary.labels.map(chordClassOf);
  return beats.slice(0, -1).map((start, i) => {
    const labels = labelScores({ start, end: beats[i + 1] ?? start }, odds, dictionary);
    const classes = new Float64Array(CHORD_CLASSES).fill(Number.NEGATIVE_INFINITY);
    labels.forEach((score, label) => {
      const place = classOf[label] ?? 0;
      classes[place] = Math.max(classes[place] ?? 0, score);
    });
    const top = Math.max(...classes);
    return { labels, classes: classes.map((score) => Math.max(LEAST_EVIDENCE, score - top)) };
  });
}
