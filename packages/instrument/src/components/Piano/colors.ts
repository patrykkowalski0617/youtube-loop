const dark = "hsl(0, 0%, 2%)";

export const pianoColor = {
  key: "var(--piano-key, hsl(0, 0%, 96%))",
  accent: "var(--piano-accent, hsl(38, 100%, 56%))",
  metal: "var(--piano-metal, hsl(0, 0%, 40%))",
  edge: "var(--piano-edge, hsl(0, 0%, 11%))",
  dark: `var(--piano-dark, ${dark})`,
  rim: `var(--piano-rim, hsl(0, 0%, 4%))`,
  chipBacking: "var(--piano-chip-backing, hsla(0, 0%, 2%, 0.86))",
  candidateFrame: `var(--piano-candidate-frame, ${dark})`,
} as const;
