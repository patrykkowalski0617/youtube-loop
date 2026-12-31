import { genieFrames, type ScreenRect, type WindowId } from "@/core";

const GENIE_MS = 520;

const dockRect = (node: HTMLElement, id: WindowId): ScreenRect => {
  const root = node.getRootNode() as Document | ShadowRoot;
  const button = root.querySelector(`[data-task="${id}"]`);
  if (button) return button.getBoundingClientRect();
  return { left: window.innerWidth / 2, top: window.innerHeight, width: 0, height: 0 };
};

export function playGenie(node: HTMLElement, id: WindowId, opening: boolean): Animation {
  const frames = genieFrames(node.getBoundingClientRect(), dockRect(node, id));
  return node.animate(
    frames.map((frame) => ({ ...frame, transformOrigin: "0 0" })),
    {
      duration: GENIE_MS,
      direction: opening ? "reverse" : "normal",
      fill: opening ? "none" : "forwards",
    },
  );
}
