import { areRelatives } from "./chordClasses";

const PASSING_BEATS = 1;
const TWIN_BEATS = 2;
const CLEAR_TWIN_MARGIN = 1;

export interface ChordRun {
  first: number;
  end: number;
  state: number;
}

const lengthOf = ({ first, end }: ChordRun): number => end - first;

function absorbed(runs: ChordRun[], isNeedless: (run: ChordRun, last: ChordRun) => boolean) {
  const kept: ChordRun[] = [];
  for (const run of runs) {
    const last = kept.at(-1);
    if (last && (last.state === run.state || isNeedless(run, last))) last.end = run.end;
    else kept.push({ ...run });
  }
  return kept;
}

function marginOver(rival: number, { first, end, state }: ChordRun, rows: Float64Array[]): number {
  const gaps = rows.slice(first, end).map((row) => (row[state] ?? 0) - (row[rival] ?? 0));
  return gaps.reduce((sum, gap) => sum + gap, 0) / Math.max(1, gaps.length);
}

export function chordSkeleton(path: number[], rows: Float64Array[], perBeat: number): ChordRun[] {
  const slots = path.map((state, first) => ({ first, end: first + 1, state }));
  const runs = absorbed(slots, () => false);
  const steady = absorbed(runs, (run) => lengthOf(run) <= PASSING_BEATS * perBeat);
  return absorbed(steady, (run, last) => {
    const [short, long] = lengthOf(run) <= lengthOf(last) ? [run, last] : [last, run];
    return (
      areRelatives(run.state, last.state) &&
      lengthOf(short) <= TWIN_BEATS * perBeat &&
      marginOver(long.state, short, rows) < CLEAR_TWIN_MARGIN
    );
  });
}
