import { stripBox } from "@/core";
import { PROGRESS_BAR_SELECTOR } from "@/youtube";

export function placeStrip(strip: HTMLElement, player: Element): void {
  const bar = document.querySelector(PROGRESS_BAR_SELECTOR);
  if (!bar) return;
  const box = stripBox(bar.getBoundingClientRect(), player.getBoundingClientRect());
  if (!box) return;
  strip.style.left = `${box.left}px`;
  strip.style.width = `${box.width}px`;
  strip.style.bottom = `${box.bottom}px`;
}
