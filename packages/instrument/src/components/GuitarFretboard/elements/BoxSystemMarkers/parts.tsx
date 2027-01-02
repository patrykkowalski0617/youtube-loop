import styled, { css } from "styled-components";

import { appearingTransition, font } from "#components/ui";
import { guitarColor } from "../../colors";
import { ENTRANCE_PROPERTY } from "../../constants";
import { fretboardLPadding, fretboardRPadding } from "../../constants";

import { MARKER_PROPERTY, STRIP_PADDING_LEFT } from "./constants";
import type { GrabZone } from "./helpers";
import {
  dimpleBody,
  grabCursor,
  minSpanWarn,
  puckBody,
  puckStrip,
  rangePlateStrip,
} from "./mixins";

export const Name = styled.span`
  position: relative;
  line-height: 1;
  text-box: trim-both cap alphabetic;
`;

interface PuckState {
  $isInRange: boolean;
  $blank: boolean;
  $clickable?: boolean;
  $isActiveBox?: boolean;
}

const puckName = ({ $isInRange, $clickable, $isActiveBox }: PuckState) => {
  if ($isInRange || $isActiveBox) return "1";
  if ($clickable) return "0.8";
  return `var(${MARKER_PROPERTY.restOpacity}, 0.75)`;
};

const puckOpacity = ({ $isInRange, $isActiveBox, $blank }: PuckState) =>
  $isInRange || $isActiveBox || $blank ? "1" : `var(${MARKER_PROPERTY.puckRestOpacity}, 0.4)`;

const puckMarker = (state: PuckState) => css`
  position: relative;
  align-self: stretch;
  padding-bottom: 0;
  opacity: 1;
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

export const Marker = styled.div<{
  $isInRange: boolean;
  $puck: boolean;
  $blank: boolean;
  $clickable?: boolean;
  $isActiveBox?: boolean;
  $grab: GrabZone | undefined;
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
  opacity: var(${MARKER_PROPERTY.restOpacity}, 0.2);
  ${({ $isInRange, $puck }) =>
    $isInRange &&
    css`
      opacity: 1;
      ${
        !$puck &&
        css`
          filter: saturate(0);
        `
      }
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
