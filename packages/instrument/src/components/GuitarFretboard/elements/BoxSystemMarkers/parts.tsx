import styled, { css, keyframes } from "styled-components";
import {
  appearingTransition,
  breakPoint,
  duration,
  font,
} from "#components/ui";
import { blackShadow, guitarColor } from "../../colors";
import { ENTRANCE_PROPERTY } from "../../constants";
import { fretboardLPadding, fretboardRPadding } from "../../parts";
import {
  MARKER_PROPERTY,
  PUCK_SIZE,
  STRIP_HEIGHT,
  STRIP_PADDING_LEFT,
} from "./constants";
import type { GrabZone } from "./helpers";

const glowPulse = keyframes`
  0% {
    filter: brightness(1.11) saturate(1.28)
    drop-shadow(0px 2px 3px ${guitarColor.boxMarker.glowHot})
    drop-shadow(0px 1px 4px ${guitarColor.boxMarker.glowSoft});
  }
  100% {
    filter: brightness(1) saturate(0) drop-shadow(0px 0px 0px transparent)
    drop-shadow(0px 0px 0px transparent);
  }
`;

const minSpanWarn = keyframes`
  0%, 100% {
    color: ${guitarColor.shared.foreground};
  }
  50% {
    color: ${guitarColor.shared.warn};
  }
`;

const fg = guitarColor.shared.foreground;
const bg = guitarColor.shared.background;

const glowKeepingColour = keyframes`
  0% {
    filter: brightness(1.11) saturate(1.28)
    drop-shadow(0px 2px 3px ${guitarColor.boxMarker.glowHot})
    drop-shadow(0px 1px 4px ${guitarColor.boxMarker.glowSoft});
  }
  100% {
    filter: brightness(1) saturate(1) drop-shadow(0px 0px 0px transparent)
    drop-shadow(0px 0px 0px transparent);
  }
`;

const puckBody = css`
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

const dimpleBody = css`
  width: 8px;
  height: 8px;
  background: var(
    ${MARKER_PROPERTY.dimple},
    color-mix(in oklab, ${bg} 45%, transparent)
  );
  box-shadow:
    inset 0.5px 0.5px 1px ${blackShadow(0.65)},
    inset -0.5px -0.5px 0 color-mix(in oklab, ${fg} 20%, transparent);
`;

export const Name = styled.span`
  position: relative;
  line-height: 1;
  text-box: trim-both cap alphabetic;
  transition: opacity ${duration.crawl};
`;

const gripKey = `var(${MARKER_PROPERTY.gripBase}, color-mix(in oklab, ${fg} 14%, ${bg}))`;

const puckStrip = css`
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

interface PuckState {
  $isInRange: boolean;
  $blank: boolean;
  $animate?: boolean;
  $clickable?: boolean;
  $isActiveBox?: boolean;
}

const puckName = ({ $isInRange, $clickable, $isActiveBox }: PuckState) => {
  if ($isInRange || $isActiveBox) return "1";
  if ($clickable) return "0.8";
  return `var(${MARKER_PROPERTY.restOpacity}, 0.75)`;
};

const puckOpacity = ({ $isInRange, $isActiveBox, $blank }: PuckState) =>
  $isInRange || $isActiveBox || $blank
    ? "1"
    : `var(${MARKER_PROPERTY.puckRestOpacity}, 0.4)`;

const puckMarker = (state: PuckState) => css`
  position: relative;
  align-self: stretch;
  padding-bottom: 0;
  opacity: 1;
  transition: 0s;
  color: var(${MARKER_PROPERTY.text}, ${guitarColor.shared.white});

  &::before {
    content: "";
    position: absolute;
    top: 50%;
    left: 50%;
    border-radius: 50%;
    transform: translate(-50%, -50%);
    ${state.$blank ? dimpleBody : puckBody}
    opacity: ${puckOpacity(state)};
  }

  & > ${Name} {
    opacity: ${puckName(state)};
    visibility: ${state.$blank ? "hidden" : "visible"};
    ${state.$isInRange &&
    css`
      transition: 0s;
    `}
  }

  ${state.$isInRange &&
  state.$animate !== false &&
  css`
    animation-name: ${glowKeepingColour};
  `}
`;

const rangePlateStrip = css`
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

export const BoxSystemMarkers = styled.div<{
  $pucks: boolean;
  $plated: boolean;
}>`
  padding-right: ${fretboardRPadding};
  padding-left: ${STRIP_PADDING_LEFT};
  position: relative;
  margin-top: -10px;
  border-radius: 20px;
  height: 28px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-direction: row;
  width: calc(1400px - ${fretboardLPadding});
  animation: var(${ENTRANCE_PROPERTY.strip}, none);
  transition: opacity ${appearingTransition};
  touch-action: pan-y;
  color: var(${MARKER_PROPERTY.text}, inherit);

  &::before {
    content: "";
    position: absolute;
    inset: 0 calc(${fretboardRPadding} - 15px) 0 ${STRIP_PADDING_LEFT};
    border-radius: 999px;
    background: var(${MARKER_PROPERTY.plate}, none);
    box-shadow: var(${MARKER_PROPERTY.edge}, none);
    backdrop-filter: var(${MARKER_PROPERTY.backdrop}, none);
    pointer-events: none;
  }

  &:hover [data-range-grips],
  &[data-dragging] [data-range-grips] {
    opacity: 0.75;
  }

  &.at-min [data-in-range="true"] {
    animation: ${minSpanWarn} 0.35s ease-in-out 3 !important;
    filter: none !important;
  }
  ${({ $pucks }) => $pucks && puckStrip}
  ${({ $plated }) => $plated && rangePlateStrip}
`;

const grabCursor = {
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

export const Marker = styled.div<{
  $isInRange: boolean;
  $puck: boolean;
  $blank: boolean;
  $animate?: boolean;
  $clickable?: boolean;
  $isActiveBox?: boolean;
  $grab?: GrabZone;
}>`
  display: flex;
  align-items: center;
  justify-content: center;
  flex: 1 1 0;
  width: 100%;
  padding-bottom: 2px;
  font-size: ${font.xl};
  user-select: none;
  z-index: 30;
  font-weight: 400;
  transition: ${duration.crawl};
  opacity: var(${MARKER_PROPERTY.restOpacity}, 0.2);
  ${({ $isInRange, $animate }) =>
    $isInRange &&
    css`
      opacity: 1;
      transition: 0s;
      ${$animate !== false &&
      css`
        animation: ${glowPulse} 6s forwards;
      `}
    `}
  ${({ $clickable }) =>
    $clickable &&
    css`
      opacity: 0.55;
      cursor: pointer;
      color: var(${MARKER_PROPERTY.text}, ${guitarColor.shared.foreground});
    `}
  ${({ $isActiveBox }) =>
    $isActiveBox &&
    css`
      opacity: 1;
      color: var(${MARKER_PROPERTY.text}, ${guitarColor.shared.white});
    `}
  ${({ $grab }) => $grab && grabCursor[$grab]}
  ${(props) => props.$puck && puckMarker(props)}
`;
