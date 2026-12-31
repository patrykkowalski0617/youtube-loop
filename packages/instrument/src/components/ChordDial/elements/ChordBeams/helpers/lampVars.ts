import type { CSSProperties } from "react";

export const lampVars = (intensity: number, delay: number): CSSProperties =>
  ({
    "--lamp-base": intensity,
    "--lamp-delay": `${delay}ms`,
  }) as CSSProperties;
