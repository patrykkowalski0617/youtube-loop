const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";

export const prefersReducedMotion = (): boolean =>
  typeof window.matchMedia === "function" && window.matchMedia(REDUCED_MOTION).matches;

export const canAnimate = (): boolean =>
  typeof Element.prototype.animate === "function" && !prefersReducedMotion();
