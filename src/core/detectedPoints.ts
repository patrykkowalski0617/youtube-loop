import { isResumed } from "./chordFix";
import { MS_PER_SECOND, POINT_MIN_GAP_SECONDS } from "./constants";
import { ID_RADIX } from "./ids";
import { type BeatGrid, type FretboardState, type FretPoint } from "./types";

const HEARD_ID_PREFIX = "h";
const HASH_FACTOR = 31;
const CREATION_STAMP_LENGTH = 9;
const BULK_POINTS = 3;

export interface DetectedPoint {
  time: number;
  state: FretboardState;
  heard?: number[] | undefined;
}

const toMillisecond = (time: number): number => Math.round(time * MS_PER_SECOND) / MS_PER_SECOND;

function heardId(time: number, state: FretboardState | null): string {
  let hash = 0;
  for (const letter of JSON.stringify(state))
    hash = (Math.imul(hash, HASH_FACTOR) + letter.charCodeAt(0)) >>> 0;
  return [HEARD_ID_PREFIX, Math.round(time * MS_PER_SECOND), hash.toString(ID_RADIX)].join("-");
}

const isUntouched = ({ id, time, state }: FretPoint): boolean => id === heardId(time, state);

export const isCorrected = (point: FretPoint): boolean =>
  point.state !== null && !isUntouched(point) && !isResumed(point);

const creationStamp = ({ id }: FretPoint): string => id.slice(0, CREATION_STAMP_LENGTH);

const isCustomized = ({ state }: FretPoint): boolean =>
  !state || !!state.range || !!state.targetNoteIndices || !!state.customShapePitchClasses;

function addedInBulk(list: FretPoint[]): (point: FretPoint) => boolean {
  const counts = new Map<string, number>();
  for (const point of list) {
    const stamp = creationStamp(point);
    counts.set(stamp, (counts.get(stamp) ?? 0) + 1);
  }
  return (point) => !isCustomized(point) && (counts.get(creationStamp(point)) ?? 0) >= BULK_POINTS;
}

export const HEARING_VERSION = 6;

export const isHeardBefore = (grid: BeatGrid, points: FretPoint[]): boolean =>
  grid.heard?.version !== HEARING_VERSION && points.some(isUntouched);

const isSameState = (a: FretboardState | undefined, b: FretboardState): boolean =>
  a?.musicKey === b.musicKey && a.baseChordKey === b.baseChordKey;

export const withoutRepeats = (detected: DetectedPoint[]): DetectedPoint[] =>
  detected.filter(({ state }, i) => !isSameState(detected[i - 1]?.state, state));

export function withDetectedPoints(list: FretPoint[], detected: DetectedPoint[]): FretPoint[] {
  const isBulk = addedInBulk(list.filter(({ id }) => !id.startsWith(`${HEARD_ID_PREFIX}-`)));
  const own = list.filter((point) => !isUntouched(point) && !isBulk(point));
  const isFree = ({ time }: DetectedPoint): boolean =>
    own.every((point) => Math.abs(point.time - time) >= POINT_MIN_GAP_SECONDS);
  const heard = detected.filter(isFree).map(({ time, state, heard: notes }) => {
    const exact = toMillisecond(time);
    return { id: heardId(exact, state), time: exact, state, ...(notes && { heard: notes }) };
  });
  return [...own, ...heard].sort((a, b) => a.time - b.time);
}
