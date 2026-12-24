import { panelIds } from "./panelIds";

const FLIPPED_CLASS = "aside-left";

export function placeAside(panel: HTMLElement): void {
  const aside = panel.querySelector<HTMLElement>(`#${panelIds.fragAside}`);
  if (!aside || panel.hidden) return;
  panel.classList.remove(FLIPPED_CLASS);
  if (aside.getBoundingClientRect().right > window.innerWidth) panel.classList.add(FLIPPED_CLASS);
}
