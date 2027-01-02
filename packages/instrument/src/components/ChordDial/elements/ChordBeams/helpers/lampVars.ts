import type { CSSProperties } from "react";

export const lampVars = (intensity: number, delay: number): CSSProperties =>
  ({
    "--lamp-base": intensity,
    "--lamp-delay": `${delay}ms`,
  }) as CSSProperties;

export const lampState = (
  slot: number,
  litSlot: number | null,
  playing: boolean,
) => ({
  "data-lit": slot === litSlot ? "" : undefined,
  "data-dark": playing && slot !== litSlot ? "" : undefined,
});
