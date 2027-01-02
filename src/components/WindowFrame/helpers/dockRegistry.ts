import { arrangeDocked, DOCKED_IDS, type WindowId, yieldingToFit } from "@/core";
import { moveWindow, persistWindows, playerState, setWindowMode } from "@/player";

import { extensionWidth } from "./extension";

const DOCK_LEFT_PROPERTY = "--ytloop-dock-left";
const DOCK_LIFT_PROPERTY = "--ytloop-dock-lift";
const ABOVE_KEY_PX = 12;
const EDGE_PX = 16;
const GAP_PX = 8;
const YIELD_ORDER: readonly WindowId[] = ["chord", "tempo", "bars", "fragments"];
const INSTRUMENT_HOST_ID = "ytloop-instrument";
const TOP_INSTRUMENT_SELECTOR = '.ytloop-door[data-place="top"]';

const windows = new Map<WindowId, HTMLElement>();
let pending = 0;

function keyOf(id: WindowId, node: HTMLElement): Element | null {
  const root = node.getRootNode() as Document | ShadowRoot;
  return root.querySelector(`[data-task="${id}"]`);
}

function measure() {
  let baseline = 0;
  const { global } = playerState();
  const docked = DOCKED_IDS.flatMap((id) => {
    const node = windows.get(id);
    const key = node && keyOf(id, node);
    const { mode, spot } = global.windows[id];
    if (!node || !key || node.hidden || mode !== "open" || spot) return [];
    const box = key.getBoundingClientRect();
    baseline = Math.max(baseline, window.innerHeight - box.top + ABOVE_KEY_PX);
    const centre = box.left + (box.width + extensionWidth(node)) / 2;
    return [{ id, node, centre, width: node.offsetWidth, height: node.offsetHeight }];
  });
  const room = {
    width: document.documentElement.clientWidth,
    height: window.innerHeight - baseline - EDGE_PX,
    edge: EDGE_PX,
    gap: GAP_PX,
  };
  return { docked, room, baseline };
}

function arrange(): void {
  pending = 0;
  const { docked, room } = measure();
  const spots = arrangeDocked(docked, room);
  docked.forEach(({ node }, index) => {
    node.style.setProperty(DOCK_LEFT_PROPERTY, `${spots[index]?.left ?? 0}px`);
    node.style.setProperty(DOCK_LIFT_PROPERTY, `${spots[index]?.lift ?? 0}px`);
  });
}

const topInstrumentBottom = (): number =>
  document
    .getElementById(INSTRUMENT_HOST_ID)
    ?.shadowRoot?.querySelector(TOP_INSTRUMENT_SELECTOR)
    ?.getBoundingClientRect().bottom ?? 0;

export function arrangeWindows(): void {
  for (const id of DOCKED_IDS) moveWindow(id, null);
  persistWindows();
  const { docked, room, baseline } = measure();
  const height = window.innerHeight - baseline - Math.max(EDGE_PX, topInstrumentBottom() + GAP_PX);
  for (const id of yieldingToFit(docked, { ...room, height }, YIELD_ORDER)) {
    setWindowMode(id, "minimized");
  }
  scheduleDocking();
}

export function scheduleDocking(): void {
  pending ||= requestAnimationFrame(arrange);
}

export function registerDocked(id: WindowId, node: HTMLElement): () => void {
  windows.set(id, node);
  const observer =
    typeof ResizeObserver === "undefined" ? null : new ResizeObserver(scheduleDocking);
  observer?.observe(node);
  window.addEventListener("resize", scheduleDocking);
  return () => {
    observer?.disconnect();
    window.removeEventListener("resize", scheduleDocking);
    windows.delete(id);
    scheduleDocking();
  };
}
