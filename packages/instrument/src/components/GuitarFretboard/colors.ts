import { paletteVars, type PaletteOverrides } from "./helpers/paletteVars";

export const abyss = (alpha = 1): string => `hsla(0, 0%, 2%, ${alpha})`;

export const blackShadow = (alpha = 1): string => `hsla(0, 0%, 0%, ${alpha})`;

const defaultPalette = {
  instrument: "hsl(38, 100%, 56%)",
  string: "color-mix(in oklab, hsl(0, 0%, 96%) 20%, hsl(0, 0%, 40%))",

  wood: {
    base: "hsl(32, 16%, 33%)",
    headstock: "hsl(26, 14%, 6%)",
    headstockFade: "hsla(26, 14%, 6%, 0)",
    sheenLow: "hsl(32, 26%, 19%)",
    sheenMid: "hsl(34, 28%, 27%)",
    sheenHigh: "hsl(38, 34%, 50%)",
    sheenEdge: "hsl(40, 34%, 30%)",
    crownSheen: "hsla(35, 52%, 62%, 0.07)",
  },

  fret: {
    top: "hsl(38, 18%, 72%)",
    high: "hsl(38, 16%, 60%)",
    rim: "hsl(36, 11%, 34%)",
    midHigh: "hsl(37, 12%, 44%)",
    mid: "hsl(38, 13%, 52%)",
    midLow: "hsl(36, 11%, 39%)",
    low: "hsl(34, 10%, 28%)",
    shadow: "hsl(32, 10%, 20%)",
    shadowDeep: "hsl(30, 10%, 13%)",
    base: "hsl(28, 10%, 7%)",
  },

  nut: {
    highlight: "hsl(34, 16%, 74%)",
    mid: "hsl(34, 14%, 65%)",
  },

  neutral: {
    muted: "hsl(0, 0%, 40%)",
  },

  sheen: {
    warm: "hsla(38, 40%, 86%, 0.16)",
    bright: "hsla(42, 30%, 96%, 0.26)",
    brightSoft: "hsla(42, 30%, 96%, 0.1)",
    nut: "hsla(38, 34%, 80%, 0.28)",
  },

  marker: {
    surface: "hsla(214, 32%, 7%, 0.92)",
    border: "hsla(198, 48%, 70%, 0.52)",
    innerShadow: "hsla(220, 40%, 2%, 0.95)",
    innerLight: "hsla(196, 60%, 86%, 0.45)",
    innerGlow: "hsla(206, 50%, 60%, 0.16)",
    rim: "hsla(24, 30%, 2%, 0.62)",
  },

  dot: {
    mid: "hsl(0, 0%, 50%)",
    border: "color-mix(in oklab, hsl(0, 0%, 96%) 16%, transparent)",
  },

  boxMarker: {
    glowHot: "rgb(255, 34, 0)",
    glowSoft: "rgba(200, 48, 28, 0.4)",
  },

  shared: {
    foreground: "oklch(0.97 0 0)",
    white: "oklch(1 0 0)",
    background: "oklch(0.216 0 0)",
    accent: "oklch(0.812 0.176 70)",
    warn: "oklch(0.678 0.21 26.4)",
    shine: "oklch(0.679 0.215 39.4)",
    shineGlow: "oklch(0.461 0.104 48)",
  },
} as const;

export type FretboardTheme = PaletteOverrides<typeof defaultPalette>;

export const guitarColor = paletteVars(defaultPalette);

export const keyToneFill = `color-mix(in oklab, ${guitarColor.instrument} 25%, ${guitarColor.shared.foreground})`;

export const keyToneAvoidFill = `color-mix(in oklab, ${guitarColor.shared.warn} 40%, ${keyToneFill})`;
