import { pointAt } from "./points";
import { type FretPoint } from "./types";

export type BoardSlot = string | null | undefined;

export interface BoardSlots {
  ids: readonly [BoardSlot, BoardSlot];
  front: 0 | 1;
}

export interface PlayedLoop {
  start: number | null;
  end: number | null;
}

export const openingSlots = (id: string | null): BoardSlots => ({ ids: [id, undefined], front: 0 });

const withSlot = (
  { ids: [first, second], front }: BoardSlots,
  slot: 0 | 1,
  id: string | null,
): BoardSlots => ({ ids: slot === 0 ? [id, second] : [first, id], front });

const behind = ({ front }: BoardSlots): 0 | 1 => (front === 0 ? 1 : 0);

export function showBoard(slots: BoardSlots, id: string | null): BoardSlots {
  if (slots.ids[slots.front] === id) return slots;
  const other = behind(slots);
  return slots.ids[other] === id ? { ...slots, front: other } : withSlot(slots, slots.front, id);
}

export function prepareBoard(slots: BoardSlots, id: BoardSlot): BoardSlots {
  if (id === undefined || slots.ids.includes(id)) return slots;
  return withSlot(slots, behind(slots), id);
}

export function upcomingPointId(
  points: FretPoint[],
  activeId: string | null,
  loop: PlayedLoop | null,
): BoardSlot {
  const next = points[points.findIndex((p) => p.id === activeId) + 1];
  const end = loop?.end;
  if (next && (end == null || next.time <= end)) return next.id;
  return pointAt(points, loop?.start ?? 0)?.id ?? null;
}

export function followingPoint(
  points: FretPoint[],
  activeId: string | null,
  loop: PlayedLoop | null,
): FretPoint | null {
  if (!loop) return points[points.findIndex((p) => p.id === activeId) + 1] ?? null;
  const id = upcomingPointId(points, activeId, loop);
  return points.find((p) => p.id === id) ?? null;
}
