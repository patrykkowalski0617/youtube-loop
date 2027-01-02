import { normalizeSpotValue, type PanelSpot } from "./panelPosition";

export const WINDOW_IDS = ["fragments", "fretboard", "piano", "tempo", "bars", "chord"] as const;

export type WindowId = (typeof WINDOW_IDS)[number];
export const DOCKED_IDS = ["fragments", "fretboard", "piano", "chord", "tempo", "bars"] as const;
export const TASK_ITEM_IDS = ["fretboard", "piano", "chord"] as const;

export type WindowMode = "open" | "minimized" | "closed";

export interface WindowPrefs {
  mode: WindowMode;
  spot: PanelSpot | null;
}

export type WindowLayout = Record<WindowId, WindowPrefs>;

export const INSTRUMENT_IDS: readonly WindowId[] = ["fretboard", "piano"];
export const SWEPT_IDS: readonly WindowId[] = DOCKED_IDS.filter(
  (id) => !INSTRUMENT_IDS.includes(id),
);

export function normalizeView(raw: unknown, instruments?: unknown): WindowId[] {
  const stored = Array.isArray(raw)
    ? raw
    : [...(Array.isArray(instruments) ? instruments : INSTRUMENT_IDS), "chord"];
  const chosen = TASK_ITEM_IDS.filter((id) => stored.includes(id));
  return chosen.some((id) => INSTRUMENT_IDS.includes(id))
    ? chosen
    : TASK_ITEM_IDS.filter((id) => INSTRUMENT_IDS.includes(id) || chosen.includes(id));
}

export interface ViewChange {
  view: WindowId[];
  open: WindowId | null;
  close: WindowId | null;
}

export function toggledView(view: readonly WindowId[], id: WindowId): ViewChange {
  if (!view.includes(id)) {
    return {
      view: TASK_ITEM_IDS.filter((v) => v === id || view.includes(v)),
      open: id,
      close: null,
    };
  }
  const other = INSTRUMENT_IDS.includes(id) ? INSTRUMENT_IDS.find((v) => v !== id) : undefined;
  const stand = other && !view.includes(other) ? other : null;
  return {
    view: TASK_ITEM_IDS.filter((v) => v !== id && (v === stand || view.includes(v))),
    open: stand,
    close: id,
  };
}

export function normalizeInstrumentOrder(raw: unknown): WindowId[] {
  const stored = Array.isArray(raw) ? raw : [];
  const known = stored.filter((id): id is WindowId => INSTRUMENT_IDS.includes(id as WindowId));
  return [...new Set([...known, ...INSTRUMENT_IDS])];
}

export const lowered = (order: readonly WindowId[], id: WindowId): WindowId[] => [
  ...order.filter((other) => other !== id),
  id,
];

export function patchWindows(
  windows: WindowLayout,
  id: WindowId,
  patch: Partial<WindowPrefs>,
): WindowLayout {
  return { ...windows, [id]: { ...windows[id], ...patch } };
}

const MODES: readonly string[] = ["open", "minimized", "closed"];

const prefs = (mode: WindowMode): WindowPrefs => ({ mode, spot: null });

export const defaultWindows = (): WindowLayout => ({
  fragments: prefs("open"),
  fretboard: prefs("open"),
  piano: prefs("closed"),
  tempo: prefs("closed"),
  bars: prefs("closed"),
  chord: prefs("closed"),
});

type Loose = Record<string, unknown>;

const asObject = (value: unknown): Loose =>
  typeof value === "object" && value !== null ? (value as Loose) : {};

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
