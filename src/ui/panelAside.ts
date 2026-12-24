import { FRAGMENT_ASIDE_ID } from "./dom";

const FLIPPED_CLASS = "aside-left";

export function placeAside(panel: HTMLElement): void {
  const aside = panel.querySelector<HTMLElement>(`#${FRAGMENT_ASIDE_ID}`);
  if (!aside || panel.hidden) return;
  panel.classList.remove(FLIPPED_CLASS);
  if (aside.getBoundingClientRect().right > window.innerWidth) panel.classList.add(FLIPPED_CLASS);
}
