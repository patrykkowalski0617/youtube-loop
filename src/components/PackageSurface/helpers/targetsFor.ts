import { DEFAULT_TARGET_NOTE_INDICES } from "@patryk/instrument/theory";

import { type FretboardState, type FretPoint, type PlayedLoop, pointAt } from "@/core";

import { proposeTargets } from "./targetProposal";

function playedPoints(points: FretPoint[], id: string, loop: PlayedLoop | null): FretPoint[] {
  const shaped = points.filter((p) => p.state);
  if (!loop) return shaped;
  const from = pointAt(points, loop.start ?? 0)?.time ?? 0;
  const inLoop = shaped.filter((p) => p.time >= from && (loop.end == null || p.time < loop.end));
  return inLoop.some((p) => p.id === id) ? inLoop : shaped;
}

export function targetsFor(
  points: FretPoint[],
  point: FretPoint | null,
  state: FretboardState | null,
  loop: PlayedLoop | null,
): number[] {
  if (state?.targetNoteIndices) return state.targetNoteIndices;
  if (!state || !point) return DEFAULT_TARGET_NOTE_INDICES;
  const cycle = playedPoints(points, point.id, loop);
  const at = cycle.findIndex((p) => p.id === point.id);
  const neighbour = (step: number): FretboardState | null => {
    if (at < 0) return null;
    const index = loop ? (at + step + cycle.length) % cycle.length : at + step;
    return index === at ? null : (cycle[index]?.state ?? null);
  };
  return proposeTargets({
    chord: state,
    previous: neighbour(-1),
    next: neighbour(1),
    heard: point.heard,
  });
}
