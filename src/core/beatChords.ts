import { type Attack } from "./attacks";
import { likeliestOnBars } from "./barChain";
import { barTrust } from "./barTrust";
import { type BeatEvidence, beatEvidence } from "./beatEvidence";
import { beatsPerBar, dividedBeats } from "./beatGrid";
import { type ChordDictionary, type ChordOdds } from "./chordChain";
import { chordClassOf } from "./chordClasses";
import { chordNamed, type HeardChord } from "./chordNames";
import { type ChordRun, chordSkeleton } from "./chordSkeleton";
import { withMaskedChords } from "./maskedChords";
import { withRepeatedEvidence } from "./repeatedEvidence";
import { type TimedChord } from "./songKey";
import { type BeatGrid } from "./types";

const ATTACK_REACH_SECONDS = 0.06;
const SLOTS_PER_BEAT = 2;

function soundStart(beat: number, attacks: Attack[]): number {
  const near = attacks.filter(({ time }) => Math.abs(time - beat) <= ATTACK_REACH_SECONDS);
  if (!near.length) return beat;
  return near.reduce((best, attack) => (attack.strength > best.strength ? attack : best)).time;
}

function detailedChord(
  { first, end, state }: ChordRun,
  evidence: BeatEvidence[],
  { labels }: ChordDictionary,
): HeardChord | null {
  const inside = evidence.slice(first, end);
  let best = Number.NEGATIVE_INFINITY;
  let chosen = "";
  labels.forEach((label, i) => {
    if (chordClassOf(label) !== state) return;
    const score = inside.reduce((sum, beat) => sum + (beat.labels[i] ?? 0), 0);
    if (score > best) [best, chosen] = [score, label];
  });
  return chordNamed(chosen);
}

export function chordsOnBeats(
  grid: BeatGrid,
  attacks: Attack[],
  odds: ChordOdds,
  dictionary: ChordDictionary,
): TimedChord[] {
  const slots = dividedBeats(grid.beats, SLOTS_PER_BEAT);
  const perBar = beatsPerBar(grid) * SLOTS_PER_BEAT;
  const phase = Math.max(0, slots.indexOf(grid.downbeats[0] ?? 0));
  const evidence = beatEvidence(slots, odds, dictionary);
  const heard = evidence.map(({ classes }) => classes);
  const bars = { phase, perBar, perBeat: SLOTS_PER_BEAT };
  const rows = withMaskedChords(withRepeatedEvidence(heard, perBar), heard, bars);
  const path = likeliestOnBars(rows, bars, barTrust(heard, bars));
  return chordSkeleton(path, rows, SLOTS_PER_BEAT).flatMap((run) => {
    const chord = detailedChord(run, evidence, dictionary);
    if (!chord) return [];
    const start = soundStart(slots[run.first] ?? 0, attacks);
    return [{ start, end: slots[run.end] ?? start, chord }];
  });
}
