import { arrangeDocked, DOCKED_IDS, type WindowId } from "@/core";
import { playerState } from "@/player";

const DOCK_LEFT_PROPERTY = "--ytloop-dock-left";
const EDGE_PX = 16;
const GAP_PX = 8;

const windows = new Map<WindowId, HTMLElement>();
let pending = 0;

function keyOf(id: WindowId, node: HTMLElement): Element | null {
  const root = node.getRootNode() as Document | ShadowRoot;
  return root.querySelector(`[data-task="${id}"]`);
}

function arrange(): void {
  pending = 0;
  const { global } = playerState();
  const docked = DOCKED_IDS.flatMap((id) => {
    const node = windows.get(id);
    const key = node && keyOf(id, node);
    const { mode, spot } = global.windows[id];
    if (!node || !key || node.hidden || mode !== "open" || spot) return [];
    const box = key.getBoundingClientRect();
    return [{ node, centre: box.left + box.width / 2, width: node.offsetWidth }];
  });
  const lefts = arrangeDocked(docked, {
    width: document.documentElement.clientWidth,
    edge: EDGE_PX,
    gap: GAP_PX,
  });
  docked.forEach(({ node }, index) => {
    node.style.setProperty(DOCK_LEFT_PROPERTY, `${lefts[index] ?? 0}px`);
  });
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
