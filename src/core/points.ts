import { POINT_MIN_GAP_SECONDS, SAME_TIME_EPSILON } from "./constants";
import { newId } from "./ids";
import { type FretboardState, type FretPoint, type ShapeChoice } from "./types";

const ID_PREFIX = "p";

const byTime = (a: FretPoint, b: FretPoint): number => a.time - b.time;

export const pointNear = (list: FretPoint[], time: number): FretPoint | null =>
  list.find((p) => Math.abs(p.time - time) < POINT_MIN_GAP_SECONDS) ?? null;

export function withPoint(list: FretPoint[], time: number): FretPoint[] {
  if (pointNear(list, time)) return list;
  return [...list, { id: newId(ID_PREFIX), time, state: null }].sort(byTime);
}

export const withoutPoint = (list: FretPoint[], id: string): FretPoint[] =>
  list.filter((p) => p.id !== id);

export const pointAt = (list: FretPoint[], time: number): FretPoint | null =>
  list.filter((p) => p.time <= time + SAME_TIME_EPSILON).at(-1) ?? null;

type Loose<T> = Partial<Record<keyof T, unknown>>;

const isObject = (value: unknown): value is object => typeof value === "object" && value !== null;

function normalizeShape(raw: unknown): ShapeChoice | null {
  if (!isObject(raw)) return null;
  const { shapeKey, offset } = raw as Loose<ShapeChoice>;
  return typeof shapeKey === "string" && typeof offset === "number" ? { shapeKey, offset } : null;
}

function normalizeState(raw: unknown): FretboardState | null {
  if (!isObject(raw)) return null;
  const { musicKey, baseChordKey, mode, shape } = raw as Loose<FretboardState>;
  if (typeof musicKey !== "string" || typeof baseChordKey !== "string") return null;
  if (typeof mode !== "string") return null;
  return { musicKey, baseChordKey, mode, shape: normalizeShape(shape) };
}

export function normalizePoints(raw: unknown): FretPoint[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter(isObject)
    .flatMap((item) => {
      const { id, time, state } = item as Loose<FretPoint>;
      if (typeof time !== "number" || !Number.isFinite(time)) return [];
      const pointId = typeof id === "string" ? id : newId(ID_PREFIX);
      return [{ id: pointId, time, state: normalizeState(state) }];
    })
    .sort(byTime);
}
