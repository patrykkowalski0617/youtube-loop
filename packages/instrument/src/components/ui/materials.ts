import { css } from "styled-components";

import { color } from "./tokens";

export const RAISED_RIM_SHADOW = `
  inset 1px 1px 0 color-mix(in oklab, ${color.fg} 34%, transparent),
  inset -1px -1px 0 ${color.shadowCast},
  inset 0 -6px 10px -8px ${color.shadowCast},
  0 10px 18px -10px ${color.shadowCast},
  0 2px 4px ${color.shadowContact},
  -1px -3px 6px -4px ${color.shadowContact}
`;

export const raisedRim = css`
  box-shadow: ${RAISED_RIM_SHADOW};
`;

export const PLATE_LIGHT = { x: 34, y: 16 } as const;

export const PLATE_STOPS = [
  { at: 0, mix: 14 },
  { at: 0.6, mix: 4 },
  { at: 1, mix: 0 },
] as const;

export const plateTone = (mix: number) =>
  mix === 0
    ? color.bg
    : `color-mix(in oklab, ${color.fg} ${mix}%, ${color.bg})`;

export const PLATE_BODY = `
  radial-gradient(
    circle at ${PLATE_LIGHT.x}% ${PLATE_LIGHT.y}%,
    ${PLATE_STOPS.map(({ at, mix }) => `${plateTone(mix)} ${at * 100}%`).join(", ")}
  )
`;

export const recessedRim = css`
  box-shadow:
    inset 1px 1px 2px ${color.shadowCast},
    inset -1px -1px 0 color-mix(in oklab, ${color.fg} 20%, transparent);
`;

export const glassBody = css`
  background: linear-gradient(
    160deg,
    color-mix(in oklab, ${color.fg} 20%, transparent),
    color-mix(in oklab, ${color.fg} 4%, transparent) 46%,
    color-mix(in oklab, ${color.fg} 11%, transparent)
  );
  backdrop-filter: blur(5px);
  box-shadow:
    inset 1px 1px 0 color-mix(in oklab, ${color.fg} 42%, transparent),
    inset -2px -2px 3px color-mix(in oklab, ${color.fg} 24%, transparent),
    inset 0 0 12px -3px ${color.shadowCast},
    0 8px 14px -10px ${color.shadowCast},
    0 2px 3px ${color.shadowContact};
`;
