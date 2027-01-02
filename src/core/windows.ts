import { normalizeSpotValue, type PanelSpot } from "./panelPosition";

export const WINDOW_IDS = ["fragments", "fretboard", "piano", "tempo", "chord", "shape"] as const;

export type WindowId = (typeof WINDOW_IDS)[number];
export const DOCKED_IDS = ["fragments", "fretboard", "piano", "chord", "tempo"] as const;
export const PICKER_IDS: readonly WindowId[] = ["shape"];
export const TASK_ITEM_IDS = ["fragments", "fretboard", "piano", "chord"] as const;

export type WindowMode = "open" | "minimized" | "closed";

export interface WindowPrefs {
  mode: WindowMode;
  spot: PanelSpot | null;
}

export type WindowLayout = Record<WindowId, WindowPrefs>;

export const INSTRUMENT_IDS: readonly WindowId[] = ["fretboard", "piano"];

export function normalizeInstruments(raw: unknown): WindowId[] {
  const chosen = Array.isArray(raw) ? INSTRUMENT_IDS.filter((id) => raw.includes(id)) : [];
  return chosen.length ? chosen : [...INSTRUMENT_IDS];
}

export function toggledInstrument(chosen: WindowId[], id: WindowId): WindowId[] {
  if (!chosen.includes(id)) return normalizeInstruments([...chosen, id]);
  return chosen.length > 1 ? chosen.filter((other) => other !== id) : chosen;
}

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
  tempo: prefs("closed"),
  chord: prefs("closed"),
  shape: prefs("closed"),
});

type Loose = Record<string, unknown>;

const asObject = (value: unknown): Loose =>
  typeof value === "object" && value !== null ? (value as Loose) : {};

export function normalizeInstrument(raw: unknown): WindowId {
  return INSTRUMENT_IDS.find((id) => id === raw) ?? "fretboard";
}

export const normalizeWindowIds = (raw: unknown): WindowId[] =>
  Array.isArray(raw) ? WINDOW_IDS.filter((id) => raw.includes(id)) : [];

function normalizeSpot(raw: unknown): PanelSpot | null {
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
