export const PERFORMANCE_ATTRIBUTE = "data-ytloop-perf";

export function markPerformance(mode: string | null): void {
  const root = document.documentElement;
  if (mode === null) root.removeAttribute(PERFORMANCE_ATTRIBUTE);
  else root.setAttribute(PERFORMANCE_ATTRIBUTE, mode);
}
