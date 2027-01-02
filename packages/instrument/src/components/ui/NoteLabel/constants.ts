import { css } from "styled-components";

import { color, instrumentElBRadius } from "#components/ui";

export const GHOST_LABEL_STRENGTH = "68%";

export const SWELL_SCALE = 1.2;

export const LEAD_ARROW_HALF_WIDTH = "5px";

export const LEAD_ARROW_HEIGHT = "5px";

export const ghostAvoidColor = `color-mix(in oklab, ${color.warn} 30%, ${color.white})`;

export const noteCommon = css`
  background-color: color-mix(in oklab, ${color.fg} 90%, ${color.bg});
  border: 1px solid ${color.primary};
  color: ${color.bg};
  border-radius: ${instrumentElBRadius};
  width: 22px;
  height: 22px;
  line-height: 22px;
`;

export const MARK_RING_PROPERTY = "--instrument-mark-ring";

export const MARK_GLOW = {
  near: "var(--instrument-mark-glow-near, 6px)",
  far: "var(--instrument-mark-glow-far, 12px)",
} as const;
