import {
  LOOP_END_TOLERANCE_SECONDS,
  POINT_MIN_GAP_SECONDS,
  SAME_TIME_EPSILON,
  SCRUB_BEFORE_START_TOLERANCE_SECONDS,
  TIME_ROUNDING_STEP,
} from "./constants";
import { newId } from "./ids";
import { roundToStep } from "./time";
import { type FretboardState, type FretPoint, type FretRange, type ShapeChoice } from "./types";

const ID_PREFIX = "p";
const POINT_LANDING_GAP_SECONDS = POINT_MIN_GAP_SECONDS + TIME_ROUNDING_STEP;

const byTime = (a: FretPoint, b: FretPoint): number => a.time - b.time;

export const pointNear = (list: FretPoint[], time: number): FretPoint | null =>
  list.find((p) => Math.abs(p.time - time) < POINT_MIN_GAP_SECONDS) ?? null;

export function withPoint(list: FretPoint[], time: number): FretPoint[] {
  if (pointNear(list, time)) return list;
  return [...list, { id: newId(ID_PREFIX), time, state: null }].sort(byTime);
}

export const withoutPoint = (list: FretPoint[], id: string): FretPoint[] =>
  list.filter((p) => p.id !== id);

function landingTime(others: FretPoint[], time: number, origin: number): number | null {
  const taken = pointNear(others, time);
  if (!taken) return time;
  const side = (time === taken.time ? origin : time) < taken.time ? -1 : 1;
  const beside = roundToStep(taken.time + side * POINT_LANDING_GAP_SECONDS);
  const landing = beside < 0 ? roundToStep(taken.time + POINT_LANDING_GAP_SECONDS) : beside;
  return pointNear(others, landing) ? null : landing;
}

export function withPointMoved(list: FretPoint[], id: string, time: number): FretPoint[] {
  const point = list.find((p) => p.id === id);
  if (!point) return list;
  const others = withoutPoint(list, id);
  const landing = landingTime(others, time, point.time);
  if (landing === null || landing === point.time) return list;
  return [...others, { ...point, time: landing }].sort(byTime);
}

export const pointAt = (list: FretPoint[], time: number): FretPoint | null =>
  list.filter((p) => p.time <= time + SAME_TIME_EPSILON).at(-1) ?? null;

export function withPointState(list: FretPoint[], id: string, state: FretboardState): FretPoint[] {
  const point = list.find((p) => p.id === id);
  if (!point || JSON.stringify(point.state) === JSON.stringify(state)) return list;
  return list.map((p) => (p === point ? { ...p, state } : p));
}

export const isOutsideLoop = (time: number, start: number | null, end: number | null): boolean =>
  (start != null && time < start - SCRUB_BEFORE_START_TOLERANCE_SECONDS) ||
  (end != null && time >= end - LOOP_END_TOLERANCE_SECONDS);

type Loose<T> = Partial<Record<keyof T, unknown>>;

const isObject = (value: unknown): value is object => typeof value === "object" && value !== null;

function normalizeShape(raw: unknown): ShapeChoice | null {
  if (!isObject(raw)) return null;
  const { shapeKey, offset } = raw as Loose<ShapeChoice>;
  return typeof shapeKey === "string" && typeof offset === "number" ? { shapeKey, offset } : null;
}

export function normalizeRange(raw: unknown): FretRange | null {
  if (!isObject(raw)) return null;
  const { start, end } = raw as Loose<FretRange>;
  return typeof start === "number" && typeof end === "number" ? { start, end } : null;
}

function normalizeNumbers(raw: unknown): number[] | null {
  return Array.isArray(raw) && raw.every((item) => Number.isInteger(item))
    ? (raw as number[])
    : null;
}

function normalizeState(raw: unknown): FretboardState | null {
  if (!isObject(raw)) return null;
  const { musicKey, baseChordKey, mode, shape, range, ...edits } = raw as Loose<FretboardState>;
  const targetNoteIndices = normalizeNumbers(edits.targetNoteIndices);
  const customShapePitchClasses = normalizeNumbers(edits.customShapePitchClasses);
  if (typeof musicKey !== "string" || typeof baseChordKey !== "string") return null;
  if (typeof mode !== "string") return null;
  return {
    musicKey,
    baseChordKey,
    mode,
    shape: normalizeShape(shape),
    range: normalizeRange(range),
    ...(targetNoteIndices && { targetNoteIndices }),
    ...(customShapePitchClasses && { customShapePitchClasses }),
  };
}

export function normalizePoints(raw: unknown): FretPoint[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter(isObject)
    .flatMap((item) => {
      const { id, time, state, ...extras } = item as Loose<FretPoint>;
      const heard = normalizeNumbers(extras.heard);
      if (typeof time !== "number" || !Number.isFinite(time)) return [];
      const pointId = typeof id === "string" ? id : newId(ID_PREFIX);
      return [{ id: pointId, time, state: normalizeState(state), ...(heard && { heard }) }];
    })
    .sort(byTime);
}

export const scaleStateAt = (points: FretPoint[], index: number): FretboardState | null =>
  (
    points
      .slice(0, index + 1)
      .filter((p) => p.state)
      .at(-1) ?? points.find((p) => p.state)
  )?.state ?? null;
