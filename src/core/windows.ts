import { normalizeSpotValue, type PanelSpot } from "./panelPosition";

export const WINDOW_IDS = ["fragments", "fretboard", "piano", "chord", "shape"] as const;

export type WindowId = (typeof WINDOW_IDS)[number];
export type WindowMode = "open" | "minimized" | "closed";

export interface WindowPrefs {
  mode: WindowMode;
  spot: PanelSpot | null;
}

export type WindowLayout = Record<WindowId, WindowPrefs>;

const INSTRUMENT_IDS: readonly WindowId[] = ["fretboard", "piano"];

export function patchWindows(
  windows: WindowLayout,
  id: WindowId,
  patch: Partial<WindowPrefs>,
): WindowLayout {
  const next = { ...windows, [id]: { ...windows[id], ...patch } };
  if (patch.mode !== "open" || !INSTRUMENT_IDS.includes(id)) return next;
  for (const other of INSTRUMENT_IDS) {
    if (other !== id) next[other] = { ...next[other], mode: "closed" };
  }
  return next;
}

const MODES: readonly string[] = ["open", "minimized", "closed"];

const prefs = (mode: WindowMode): WindowPrefs => ({ mode, spot: null });

export const defaultWindows = (): WindowLayout => ({
  fragments: prefs("open"),
  fretboard: prefs("open"),
  piano: prefs("closed"),
  chord: prefs("closed"),
  shape: prefs("closed"),
});

type Loose = Record<string, unknown>;

const asObject = (value: unknown): Loose =>
  typeof value === "object" && value !== null ? (value as Loose) : {};

export function normalizeSpot(raw: unknown): PanelSpot | null {
  const { x, y } = asObject(raw);
  return typeof x === "number" && typeof y === "number"
    ? { x: normalizeSpotValue(x), y: normalizeSpotValue(y) }
    : null;
}

function normalizePrefs(raw: unknown, fallback: WindowPrefs): WindowPrefs {
  const { mode, spot } = asObject(raw);
  return {
    mode: typeof mode === "string" && MODES.includes(mode) ? (mode as WindowMode) : fallback.mode,
    spot: normalizeSpot(spot),
  };
}

export function normalizeWindows(raw: unknown, legacySpot: unknown): WindowLayout {
  const stored = asObject(raw);
  const defaults = defaultWindows();
  const layout = Object.fromEntries(
    WINDOW_IDS.map((id) => [id, normalizePrefs(stored[id], defaults[id])]),
  ) as WindowLayout;
  layout.fragments.spot ??= normalizeSpot(legacySpot);
  return layout;
}
