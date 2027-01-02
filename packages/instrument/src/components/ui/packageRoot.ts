import { css } from "styled-components";

const FONT_FAMILY = "IBM Plex Sans";

const FONT_PROPERTY = "--fretboard-font";

/** @internal */
export const PACKAGE_VARIABLES: Readonly<Record<string, string>> = {
  "--radius-sm": "4px",
  "--radius-md": "8px",
  "--c-white": "oklch(1 0 0)",
  "--c-black": "oklch(0 0 0)",
  "--c-neutral-50": "oklch(0.970 0 0)",
  "--c-neutral-200": "oklch(0.802 0 0)",
  "--c-neutral-900": "oklch(0.216 0 0)",
  "--c-neutral-950": "oklch(0.132 0 0)",
  "--c-rust-300": "oklch(0.679 0.215 39.4)",
  "--c-amber-400": "oklch(0.812 0.176 70.0)",
  "--c-red-400": "oklch(0.720 0.245 25.5)",
  "--c-red-500": "oklch(0.678 0.210 26.4)",
  "--c-ember-300": "oklch(0.640 0.196 34.1)",
  "--c-blue-300": "oklch(0.812 0.150 225.0)",
  "--c-green-300": "oklch(0.825 0.150 162.0)",
  "--c-violet-300": "oklch(0.745 0.145 305.0)",
  "--void": "var(--c-neutral-950)",
  "--background": "var(--c-neutral-900)",
  "--foreground": "var(--c-neutral-50)",
  "--muted-foreground": "var(--c-neutral-200)",
  "--primary": "var(--c-rust-300)",
  "--warn": "var(--c-red-500)",
  "--caution": "var(--c-amber-400)",
  "--caution-foreground": "var(--c-neutral-950)",
  "--role-tonic": "var(--c-blue-300)",
  "--role-subdominant": "var(--c-green-300)",
  "--role-dominant": "var(--c-red-400)",
  "--tone-perfect": "var(--c-white)",
  "--tone-guide": "var(--c-amber-400)",
  "--tone-color": "var(--c-violet-300)",
  "--tone-avoid": "var(--c-red-500)",
  "--ember-glow": "var(--c-ember-300)",
  "--font": `"${FONT_FAMILY}", sans-serif`,
};

/** @internal */
export const COLOR_PROPERTY = {
  background: "--instrument-color-background",
  foreground: "--instrument-color-foreground",
  mutedForeground: "--instrument-color-muted-foreground",
  void: "--instrument-color-void",
  roleTonic: "--instrument-color-role-tonic",
  roleSubdominant: "--instrument-color-role-subdominant",
  roleDominant: "--instrument-color-role-dominant",
  tonePerfect: "--instrument-color-tone-perfect",
  toneGuide: "--instrument-color-tone-guide",
  toneColor: "--instrument-color-tone-color",
  toneAvoid: "--instrument-color-tone-avoid",
  primary: "--instrument-color-primary",
  emberGlow: "--instrument-color-ember-glow",
  warn: "--instrument-color-warn",
  caution: "--instrument-color-caution",
  cautionForeground: "--instrument-color-caution-foreground",
} as const;

const inputs = new Map<string, string>([
  ["--font", FONT_PROPERTY],
  ...Object.values(COLOR_PROPERTY).map(
    (input) => [input.replace("--instrument-color-", "--"), input] as const,
  ),
]);

const declarations = Object.entries(PACKAGE_VARIABLES)
  .map(([name, value]) => {
    const input = inputs.get(name);
    return `${name}: ${input ? `var(${input}, ${value})` : value};`;
  })
  .join("\n");

export const packageRoot = css`
  ${declarations}
  color-scheme: dark;
  color: var(--foreground);
  font-family: var(--font);

  :where(&, & *, & *::before, & *::after) {
    box-sizing: border-box;
    margin: 0;
    padding: 0;
    -webkit-tap-highlight-color: transparent;
  }
`;
