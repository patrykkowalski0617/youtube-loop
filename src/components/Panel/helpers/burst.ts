import { burstGeometry } from "@/core";

const BURST_CLASS = "ytloop-burst";
const REACH_PROPERTY = "--burst-reach";
const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";

export const prefersReducedMotion = (): boolean =>
  typeof window.matchMedia === "function" && window.matchMedia(REDUCED_MOTION).matches;

export function removeBurst(panel: HTMLElement): void {
  panel.querySelector(`.${BURST_CLASS}`)?.remove();
}

export function fireBurst(panel: HTMLElement): void {
  removeBurst(panel);
  const geometry = burstGeometry(panel.getBoundingClientRect(), {
    width: window.innerWidth,
    height: window.innerHeight,
  });
  if (!geometry) return;
  const burst = document.createElement("div");
  burst.className = BURST_CLASS;
  burst.style.animationDuration = `${geometry.durationMs}ms`;
  burst.style.setProperty(REACH_PROPERTY, String(geometry.reach));
  panel.appendChild(burst);
  setTimeout(() => {
    burst.remove();
  }, geometry.durationMs);
}
