import { type Box, normalizeSpotValue, type PanelSpot, type Point } from "./panelPosition";

export const WINDOW_IDS = ["loop", "fragments", "fretboard", "chord", "shape"] as const;

export type WindowId = (typeof WINDOW_IDS)[number];
export type WindowMode = "open" | "minimized" | "closed";
export type SnapSide = "left" | "right";

export interface WindowPrefs {
  mode: WindowMode;
  spot: PanelSpot | null;
  snap: SnapSide | null;
}

export type WindowLayout = Record<WindowId, WindowPrefs>;

export interface Anchor extends Point {
  width: number;
}

const MODES: readonly string[] = ["open", "minimized", "closed"];
const SIDES: readonly string[] = ["left", "right"];

const prefs = (mode: WindowMode, snap: SnapSide | null = null): WindowPrefs => ({
  mode,
  spot: null,
  snap,
});

export const defaultWindows = (): WindowLayout => ({
  loop: prefs("open"),
  fragments: prefs("open", "right"),
  fretboard: prefs("open"),
  chord: prefs("closed"),
  shape: prefs("closed"),
});

type Loose = Record<string, unknown>;

const asObject = (value: unknown): Loose =>
  typeof value === "object" && value !== null ? (value as Loose) : {};

function normalizeSpot(raw: unknown): PanelSpot | null {
  const { x, y } = asObject(raw);
  return typeof x === "number" && typeof y === "number"
    ? { x: normalizeSpotValue(x), y: normalizeSpotValue(y) }
    : null;
}

function normalizePrefs(raw: unknown, fallback: WindowPrefs): WindowPrefs {
  const { mode, spot, snap } = asObject(raw);
  const snapped = typeof snap === "string" && SIDES.includes(snap) ? (snap as SnapSide) : null;
  return {
    mode: typeof mode === "string" && MODES.includes(mode) ? (mode as WindowMode) : fallback.mode,
    spot: normalizeSpot(spot),
    snap: snap === undefined ? fallback.snap : snapped,
  };
}

export function normalizeWindows(raw: unknown, legacyLoopSpot: unknown): WindowLayout {
  const stored = asObject(raw);
  const defaults = defaultWindows();
  const layout = Object.fromEntries(
    WINDOW_IDS.map((id) => [id, normalizePrefs(stored[id], defaults[id])]),
  ) as WindowLayout;
  layout.loop.spot ??= normalizeSpot(legacyLoopSpot);
  return layout;
}

export const snappedPoint = (anchor: Anchor, box: Box, side: SnapSide, gap: number): Point => ({
  left: side === "right" ? anchor.left + anchor.width + gap : anchor.left - gap - box.width,
  top: anchor.top,
});

export function fittingSide(
  side: SnapSide,
  anchor: Anchor,
  box: Box,
  gap: number,
  viewportWidth: number,
): SnapSide | null {
  const fits = (candidate: SnapSide): boolean => {
    const { left } = snappedPoint(anchor, box, candidate, gap);
    return left >= 0 && left + box.width <= viewportWidth;
  };
  const order: SnapSide[] = side === "left" ? ["left", "right"] : ["right", "left"];
  return order.find(fits) ?? null;
}

export function snapSideNear(
  point: Point,
  anchor: Anchor,
  box: Box,
  gap: number,
  reach: number,
): SnapSide | null {
  const near = (side: SnapSide): boolean => {
    const target = snappedPoint(anchor, box, side, gap);
    return Math.abs(point.left - target.left) <= reach && Math.abs(point.top - target.top) <= reach;
  };
  return (["left", "right"] as const).find(near) ?? null;
}
