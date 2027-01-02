import { css } from "styled-components";

import { color } from "./tokens";

const RAISED_RIM_SHADOW = `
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
