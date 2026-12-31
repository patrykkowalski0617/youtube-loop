import { css, type RuleSet } from "styled-components";

import type { ChordRole } from "#data";
import type { PlayingMark } from "#types";
import type { NoteRole } from "#utils";

export const TABLET_MIN_WIDTH = 768;

export const DESKTOP_MIN_WIDTH = 1024;

export const DESKTOP_LARGE_MIN_WIDTH = 1400;

export const breakPoint = {
  narrowOnly: (styles: RuleSet<object>) => css`
    @media (max-width: 499px) {
      ${styles}
    }
  `,
  mobileOnly: (styles: RuleSet<object>) => css`
    @media (max-width: 767px) {
      ${styles}
    }
  `,
  tablet: (styles: RuleSet<object>) => css`
    @media (min-width: ${TABLET_MIN_WIDTH}px) {
      ${styles}
    }
  `,
  desktop: (styles: RuleSet<object>) => css`
    @media (min-width: ${DESKTOP_MIN_WIDTH}px) {
      ${styles}
    }
  `,
  desktopOnly: (styles: RuleSet<object>) => css`
    @media (min-width: ${DESKTOP_MIN_WIDTH}px) and (max-width: ${
        DESKTOP_LARGE_MIN_WIDTH - 1
      }px) {
      ${styles}
    }
  `,
  desktopLarge: (styles: RuleSet<object>) => css`
    @media (min-width: ${DESKTOP_LARGE_MIN_WIDTH}px) {
      ${styles}
    }
  `,
};

export const color = {
  bg: "var(--background)",
  bgStrong: "var(--background-strong)",
  sheet: "var(--sheet)",

  surface: "color-mix(in oklab, var(--foreground) 16%, var(--background))",
  surfaceHover: "color-mix(in oklab, var(--foreground) 26%, var(--background))",
  surfaceActive:
    "color-mix(in oklab, var(--foreground) 36%, var(--background))",
  surfaceTransparent: "color-mix(in oklab, transparent 70%, var(--background))",

  emphasis: "color-mix(in oklab, var(--brand) 26%, var(--background))",
  emphasisHover: "color-mix(in oklab, var(--brand) 40%, var(--background))",

  stateHover: "color-mix(in oklab, var(--foreground) 8%, transparent)",
  stateActive: "color-mix(in oklab, var(--foreground) 16%, transparent)",

  fg: "var(--foreground)",
  fgMuted: "var(--muted-foreground)",
  fgOnEmphasis: "var(--void)",

  border: "color-mix(in oklab, var(--foreground) 14%, transparent)",
  borderStrong: "color-mix(in oklab, var(--foreground) 28%, transparent)",
  borderShade: "color-mix(in oklab, var(--c-black) 85%, transparent)",
  borderRaised: "color-mix(in oklab, var(--foreground) 7%, transparent)",
  borderHover: "var(--hover-glow)",
  focusRing: "var(--primary)",

  primary: "var(--primary)",
  secondary: "var(--secondary)",
  secondaryMuted:
    "color-mix(in oklab, var(--secondary) 50%, var(--background))",
  brand: "var(--brand)",
  brandActive: "var(--brand-active)",
  warn: "var(--warn)",
  warnFg: "var(--warn-foreground)",
  caution: "var(--caution)",
  cautionFg: "var(--caution-foreground)",
  info: "var(--info)",
  infoFg: "var(--info-foreground)",
  baseChord: "var(--base-chord)",
  led: "var(--led)",

  shadow: "color-mix(in oklab, var(--void) 20%, transparent)",
  shadowCast: "color-mix(in oklab, var(--c-black) 85%, transparent)",
  shadowContact: "color-mix(in oklab, var(--c-black) 65%, transparent)",
  scrim: "color-mix(in oklab, var(--void) 55%, transparent)",
  void: "var(--void)",
  white: "var(--c-white)",
  black: "var(--c-black)",
} as const;

export const ember = {
  edge: "var(--ember)",
  edgeSoft: "color-mix(in oklab, var(--ember) 60%, var(--background))",
  fillOff: "color-mix(in oklab, var(--ember-dark) 46%, var(--background))",
  fillOn: "color-mix(in oklab, var(--ember) 20%, var(--background))",
  hot: "var(--ember-hot)",
  glow: "var(--ember-glow)",
  hoverOutline: "color-mix(in oklab, var(--ember-hot) 50%, var(--background))",
} as const;

export const roleColor: Record<ChordRole, string> = {
  tonic: "var(--role-tonic)",
  subdominant: "var(--role-subdominant)",
  dominant: "var(--role-dominant)",
};

export const toneColor: Record<NoteRole, string> = {
  perfectConsonance: "var(--tone-perfect)",
  guideTone: "var(--tone-guide)",
  color: "var(--tone-color)",
  warn: "var(--tone-avoid)",
};

const CHORD_A = "var(--chord-a, var(--role-tonic))";

const CHORD_B = "var(--chord-b, var(--role-dominant))";

export const markColor = {
  start: CHORD_A,
  target: CHORD_B,
} as const;

export const runToneColor = {
  chordA: CHORD_A,
  chordB: CHORD_B,
  chordABoundary: CHORD_A,
  chordBBoundary: CHORD_B,
} as const;

export const markToneColor: Record<PlayingMark, string> = {
  ...runToneColor,
  start: markColor.start,
  target: markColor.target,
};

export const PLAYING_MARK_ATTRIBUTE = "data-playing-mark";

export const PLAYED_TONE_PROPERTY = "--played-tone";

const DIM_TONE_MIX = "50%";

export const dimTone = (tone: string): string =>
  `color-mix(in oklab, ${tone} ${DIM_TONE_MIX}, ${color.bg})`;

export const HAIRLINE_TOP_SHADOW = `inset 0 1px 0 color-mix(in oklab, var(--led) 16%, transparent)`;

export const space = {
  _1: "4px",
  _2: "8px",
  _3: "12px",
  _4: "16px",
  _6: "24px",
  _8: "32px",
} as const;

export const font = {
  family: "var(--font)",
  xs: "0.7rem",
  sm: "0.8rem",
  md: "0.875rem",
  lg: "1rem",
  xl: "1.2rem",
  xxl: "2rem",
  light: "300",
  normal: "400",
  bold: "500",
  heavy: "600",
} as const;

export const radius = {
  sm: "var(--radius-sm)",
  md: "var(--radius-md)",
  lg: "var(--radius-lg)",
} as const;

export const zIndex = {
  stickyInstrument: 3,
  celebration: 4,
  header: 10,
  overlay: 500,
  sideMenu: 501,
  popover: 550,
  dialogOverlay: 600,
  dialog: 601,
  devTools: 1000,
  top: 9999,
} as const;

export const instrumentElBRadius = "4px";

export const notePill = {
  width: "36px",
  height: "22px",
  radius: "6px",
  frame: "3px",
} as const;

export const SETTLE_MS = 1400;

export const duration = {
  instant: "0ms",
  fast: "150ms",
  base: "250ms",
  slow: "400ms",
  settle: `${SETTLE_MS}ms`,
  crawl: "3000ms",
} as const;

export const ease = {
  out: "cubic-bezier(0.0, 0.0, 0.2, 1)",
  inOut: "cubic-bezier(0.4, 0.0, 0.2, 1)",
} as const;

export const element = {
  heightSm: "28px",
  height: "32px",
  heightLg: "38px",
  buttonUnit: "50px",
} as const;

export const ELEVATION_PROPERTY = {
  fretboard: "--fretboard-elevation",
  piano: "--piano-elevation",
  chordDial: "--chord-dial-elevation",
  borrowedSwitch: "--chord-dial-switch-elevation",
  shapePicker: "--shape-picker-elevation",
  shapeSelector: "--shape-selector-elevation",
  shapeSelectorPressed: "--shape-selector-pressed-elevation",
} as const;

const NO_ELEVATION = "0 0 transparent";

export const elevation = (of: keyof typeof ELEVATION_PROPERTY): string =>
  `var(${ELEVATION_PROPERTY[of]}, ${NO_ELEVATION})`;

export const appearingTransition = `1s`;

export const SCROLLBAR_WIDTH = "4px";

export const customScrollbar = css`
  scrollbar-width: thin;
  scrollbar-color: ${color.border} transparent;

  &::-webkit-scrollbar {
    width: ${SCROLLBAR_WIDTH};
    height: ${SCROLLBAR_WIDTH};
  }
  &::-webkit-scrollbar-track {
    background: transparent;
  }
  &::-webkit-scrollbar-thumb {
    background: ${color.border};
    border-radius: 2px;
  }
  &::-webkit-scrollbar-thumb:hover {
    background: ${color.fgMuted};
  }
`;

export const FONT_FAMILY = "IBM Plex Sans";

export const FONT_PROPERTY = "--fretboard-font";

export const PACKAGE_VARIABLES: Readonly<Record<string, string>> = {
  "--radius-sm": "4px",
  "--radius-md": "8px",
  "--radius-lg": "16px",
  "--c-white": "oklch(1 0 0)",
  "--c-black": "oklch(0 0 0)",
  "--c-neutral-50": "oklch(0.970 0 0)",
  "--c-neutral-200": "oklch(0.802 0 0)",
  "--c-neutral-900": "oklch(0.216 0 0)",
  "--c-neutral-950": "oklch(0.132 0 0)",
  "--c-rust-300": "oklch(0.679 0.215 39.4)",
  "--c-rust-400": "oklch(0.621 0.140 45.3)",
  "--c-rust-700": "oklch(0.461 0.104 48.0)",
  "--c-amber-200": "oklch(0.868 0.152 76.0)",
  "--c-amber-300": "oklch(0.813 0.073 70.2)",
  "--c-amber-400": "oklch(0.812 0.176 70.0)",
  "--c-red-200": "oklch(0.874 0.046 20.4)",
  "--c-red-400": "oklch(0.720 0.245 25.5)",
  "--c-red-500": "oklch(0.678 0.210 26.4)",
  "--c-ember-100": "oklch(0.934 0.044 63.5)",
  "--c-ember-300": "oklch(0.640 0.196 34.1)",
  "--c-ember-500": "oklch(0.546 0.184 32.3)",
  "--c-ember-900": "oklch(0.179 0.036 39.9)",
  "--c-blue-300": "oklch(0.812 0.150 225.0)",
  "--c-blue-500": "oklch(0.650 0.140 253)",
  "--c-green-300": "oklch(0.825 0.150 162.0)",
  "--c-violet-300": "oklch(0.745 0.145 305.0)",
  "--c-teal-50": "oklch(0.977 0.006 195.5)",
  "--c-teal-500": "oklch(0.624 0.106 195.7)",
  "--void": "var(--c-neutral-950)",
  "--background": "var(--c-neutral-900)",
  "--background-strong": "var(--c-neutral-900)",
  "--sheet": "var(--c-neutral-900)",
  "--foreground": "var(--c-neutral-50)",
  "--muted-foreground": "var(--c-neutral-200)",
  "--primary": "var(--c-rust-300)",
  "--secondary": "var(--c-rust-700)",
  "--brand": "var(--c-amber-400)",
  "--brand-active": "var(--c-amber-200)",
  "--warn": "var(--c-red-500)",
  "--warn-foreground": "var(--c-red-200)",
  "--caution": "var(--c-amber-400)",
  "--caution-foreground": "var(--c-neutral-950)",
  "--info": "var(--c-teal-500)",
  "--info-foreground": "var(--c-teal-50)",
  "--base-chord": "var(--c-blue-500)",
  "--role-tonic": "var(--c-blue-300)",
  "--role-subdominant": "var(--c-green-300)",
  "--role-dominant": "var(--c-red-400)",
  "--tone-perfect": "var(--c-white)",
  "--tone-guide": "var(--c-amber-400)",
  "--tone-color": "var(--c-violet-300)",
  "--tone-avoid": "var(--c-red-500)",
  "--hover-glow": "var(--c-rust-400)",
  "--led": "var(--c-amber-300)",
  "--ember": "var(--c-ember-500)",
  "--ember-dark": "var(--c-ember-900)",
  "--ember-hot": "var(--c-ember-100)",
  "--ember-glow": "var(--c-ember-300)",
  "--font": `"${FONT_FAMILY}", sans-serif`,
};

export const COLOR_PROPERTY = {
  background: "--instrument-color-background",
  backgroundStrong: "--instrument-color-background-strong",
  sheet: "--instrument-color-sheet",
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
  secondary: "--instrument-color-secondary",
  brand: "--instrument-color-brand",
  brandActive: "--instrument-color-brand-active",
  led: "--instrument-color-led",
  hoverGlow: "--instrument-color-hover-glow",
  ember: "--instrument-color-ember",
  emberDark: "--instrument-color-ember-dark",
  emberHot: "--instrument-color-ember-hot",
  emberGlow: "--instrument-color-ember-glow",
  warn: "--instrument-color-warn",
  warnForeground: "--instrument-color-warn-foreground",
  caution: "--instrument-color-caution",
  cautionForeground: "--instrument-color-caution-foreground",
  info: "--instrument-color-info",
  infoForeground: "--instrument-color-info-foreground",
  baseChord: "--instrument-color-base-chord",
} as const;

export const PROJECT_PROPERTIES: readonly string[] = [
  FONT_PROPERTY,
  ...Object.values(COLOR_PROPERTY),
  ...Object.values(ELEVATION_PROPERTY),
];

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
