import { SILENT_CLASS } from "./chordClasses";

const SURE_MARGIN = 1.5;
const CHANCE_SHARE = 0.5;
const FULL_TRUST_SHARE = 0.75;
const LEAST_CHANGES = 8;

export interface Bars {
  phase: number;
  perBar: number;
  perBeat: number;
}

export function placeInBar(slot: number, { phase, perBar }: Bars): number {
  return (((slot - phase) % perBar) + perBar) % perBar;
}

function sureChord(row: Float64Array): number | null {
  let [best, top, second] = [0, Number.NEGATIVE_INFINITY, Number.NEGATIVE_INFINITY];
  row.forEach((score, place) => {
    if (score > top) [best, second, top] = [place, top, score];
    else if (score > second) second = score;
  });
  return best !== SILENT_CLASS && top - second >= SURE_MARGIN ? best : null;
}

export function barTrust(rows: Float64Array[], bars: Bars): number {
  const sure = rows.map(sureChord);
  let changes = 0;
  let onBars = 0;
  for (let slot = 2; slot + 1 < sure.length; slot++) {
    const [before, after] = [sure[slot - 1], sure[slot]];
    if (before === null || after === null || before === after) continue;
    if (sure[slot - 2] !== before || sure[slot + 1] !== after) continue;
    changes++;
    if (placeInBar(slot, bars) % (bars.perBar / 2) === 0) onBars++;
  }
  if (changes < LEAST_CHANGES) return 1;
  const trust = (onBars / changes - CHANCE_SHARE) / (FULL_TRUST_SHARE - CHANCE_SHARE);
  return Math.min(1, Math.max(0, trust));
}
