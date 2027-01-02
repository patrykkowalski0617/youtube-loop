import { css, keyframes } from "styled-components";

import { breakPoint } from "#components/ui";
import { blackShadow, guitarColor } from "../../colors";

import { MARKER_PROPERTY, PUCK_SIZE, STRIP_HEIGHT } from "./constants";

export const minSpanWarn = keyframes`
  0%, 100% {
    color: ${guitarColor.shared.foreground};
  }
  50% {
    color: ${guitarColor.shared.warn};
  }
`;

const fg = guitarColor.shared.foreground;
const bg = guitarColor.shared.background;

export const puckBody = css`
  width: ${PUCK_SIZE}px;
  height: ${PUCK_SIZE}px;
  background: var(
    ${MARKER_PROPERTY.puck},
    linear-gradient(
      160deg,
      color-mix(in oklab, ${fg} 14%, ${bg}),
      color-mix(in oklab, ${fg} 8%, ${bg})
    )
  );
  box-shadow:
    inset 0.5px 0.5px 0 color-mix(in oklab, ${fg} 16%, transparent),
    inset -0.5px -0.5px 0 ${blackShadow(0.35)},
    0 1px 1px ${blackShadow(0.3)};
`;

export const dimpleBody = css`
  width: 8px;
  height: 8px;
  background: var(${MARKER_PROPERTY.dimple}, color-mix(in oklab, ${bg} 45%, transparent));
  box-shadow:
    inset 0.5px 0.5px 1px ${blackShadow(0.65)},
    inset -0.5px -0.5px 0 color-mix(in oklab, ${fg} 20%, transparent);
`;

const gripKey = `var(${MARKER_PROPERTY.gripBase}, color-mix(in oklab, ${fg} 14%, ${bg}))`;

export const puckStrip = css`
  margin-top: -16px;
  height: ${STRIP_HEIGHT}px;
  align-items: center;

  &::before {
    content: none;
  }

  &:hover [data-range-grips],
  &[data-dragging] [data-range-grips] {
    opacity: 1;
  }

  [data-range-grips] > span {
    border-radius: 1px;
    background-color: ${gripKey};
    box-shadow:
      0 0 0 4px ${gripKey},
      0 0 0 5px color-mix(in oklab, ${fg} 24%, transparent),
      0 1px 2px 5px ${blackShadow(0.35)};
  }
`;

export const rangePlateStrip = css`
  [data-plate-reach] {
    display: none;
  }

  &:hover,
  &[data-dragging] {
    [data-plate-reach] {
      display: block;
    }

    [data-plate-rest] {
      display: none;
    }
  }
`;

export const grabCursor = {
  start: css`
    cursor: ew-resize;
  `,
  end: css`
    cursor: ew-resize;
  `,
  move: css`
    cursor: grab;

    &:active {
      cursor: grabbing;
    }

    ${breakPoint.mobileOnly(css`
      cursor: auto;
    `)}
  `,
};
