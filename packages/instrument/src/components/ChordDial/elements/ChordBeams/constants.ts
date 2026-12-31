import { DIAL_GEOMETRY } from "../../geometry";

const { center, chord, note } = DIAL_GEOMETRY;

const SVG_UNITS = 1000;

const units = (ratio: number) => ratio * SVG_UNITS;

const boundsOf = (reach: number) => ({
  x: -reach,
  y: -reach,
  width: reach * 2,
  height: reach * 2,
});

export const VIEW_BOX = [
  -SVG_UNITS / 2,
  -SVG_UNITS / 2,
  SVG_UNITS,
  SVG_UNITS,
].join(" ");

export const SOURCE_RADIUS = units(center.diameter / 2);

export const RING_INNER_RADIUS = units(note.radius - note.diameter / 2);

export const RING_OUTER_RADIUS = units(note.radius + note.diameter / 2);

export const CHIP_RADIUS = units(chord.radius);

export const CHIP_SIZE = units(chord.diameter / 2);

const BEAM_OVERSHOOT = 1.15;

export const BEAM_REACH = CHIP_RADIUS + CHIP_SIZE * BEAM_OVERSHOOT;

export const SHADOW_REACH = SVG_UNITS * 0.7;

export const BEAM_BOUNDS = boundsOf(BEAM_REACH * BEAM_OVERSHOOT);

export const SHADOW_BOUNDS = boundsOf(SHADOW_REACH);

export const WIDE_SPREAD_DEGREES = 15;

export const CORE_SPREAD_DEGREES = 6.5;

export const WIDE_BEAM_OPACITY = 0.2;

export const CORE_BEAM_OPACITY = 0.42;

export const CONE_ORIGIN_RADIUS = SOURCE_RADIUS * 0.4;

const stopAt = (radius: number) => radius / BEAM_REACH;

const RING_INNER_STOP = stopAt(RING_INNER_RADIUS);

const RING_OUTER_STOP = stopAt(RING_OUTER_RADIUS);

const LIP_SHADOW_STOP = RING_INNER_STOP + 0.004;

const WALL_BAND = 0.018;

export type BeamTint = "hot" | "warm" | "plain";

export interface BeamStop {
  offset: number;
  tint: BeamTint;
  opacity: number;
}

export const BEAM_STOPS: BeamStop[] = [
  { offset: 0, tint: "hot", opacity: 0.9 },
  { offset: 0.2, tint: "warm", opacity: 0.62 },
  { offset: RING_INNER_STOP, tint: "warm", opacity: 0.42 },
  { offset: LIP_SHADOW_STOP, tint: "plain", opacity: 0.05 },
  {
    offset: (RING_INNER_STOP + RING_OUTER_STOP) / 2,
    tint: "plain",
    opacity: 0.08,
  },
  { offset: RING_OUTER_STOP - WALL_BAND, tint: "plain", opacity: 0.08 },
  { offset: RING_OUTER_STOP, tint: "plain", opacity: 0.17 },
  { offset: RING_OUTER_STOP + WALL_BAND, tint: "plain", opacity: 0.1 },
  { offset: 1, tint: "plain", opacity: 0.1 },
];

export const RIM_STOPS: BeamStop[] = [
  { offset: 0, tint: "warm", opacity: 0.5 },
  { offset: 0.4, tint: "plain", opacity: 0.26 },
  { offset: 0.72, tint: "plain", opacity: 0.07 },
  { offset: 1, tint: "plain", opacity: 0 },
];

export const WALL_WIDTH = units(0.003);

export const LIP_WIDTH = WALL_WIDTH * 0.6;

export const WALL_LIT_OPACITY = 0.62;

export const WALL_LIP_OPACITY = 0.16;

export const WEDGE_SPREAD_DEGREES = WIDE_SPREAD_DEGREES * 1.4;

export const SOFT_BLUR = 14;

export const CORE_BLUR = 7;

export const WEDGE_FADE = 26;

export const HAZE = {
  baseFrequency: 0.004,
  octaves: 2,
  seed: 7,
  density: "0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  1.7 0 0 0 -0.4",
  carry: 1.05,
  scatter: 0.3,
} as const;

export const DOME_LIGHT_SPREAD = 1.4;

export const HOVER_GAIN = 1.7;

export const HOVER_BRIGHTNESS = 2.1;

export const HOVER_SATURATION = 1.2;
