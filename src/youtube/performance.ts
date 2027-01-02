const PERFORMANCE_ATTRIBUTE = "data-ytloop-perf";
export const VIDEO_OFF_ATTRIBUTE = "data-ytloop-video-off";

export function markPerformance(mode: string | null): void {
  const root = document.documentElement;
  if (mode === null) root.removeAttribute(PERFORMANCE_ATTRIBUTE);
  else root.setAttribute(PERFORMANCE_ATTRIBUTE, mode);
}

export function markVideoOff(off: boolean): void {
  document.documentElement.toggleAttribute(VIDEO_OFF_ATTRIBUTE, off);
}
