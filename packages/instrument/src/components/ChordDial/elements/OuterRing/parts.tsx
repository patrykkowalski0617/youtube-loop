import styled, { css } from "styled-components";
import { color, duration, font, glassBody } from "#components/ui";

import {
  DIAL_PROPERTY,
  LAYER,
  PLATE_PROPERTY,
  TYPE_RATIO,
} from "../../constants";
import { ofDial } from "../../geometry";
import { orbit } from "../../mixins";

import { CHIP_CAPTION_WIDTH, CHIP_ROLE_VAR } from "./constants";

const RIM_RATIO = 0.009;
const SELECTED_RING_RATIO = 0.008;
const SELECTED_GAP_RATIO = 0.007;

const selectedRing = css`
  &[data-selected]::after {
    content: "";
    position: absolute;
    inset: ${ofDial(SELECTED_GAP_RATIO)};
    border: ${ofDial(SELECTED_RING_RATIO)} solid
      var(${DIAL_PROPERTY.chipSelected}, var(${CHIP_ROLE_VAR}));
    border-radius: 50%;
    pointer-events: none;
  }
`;

const roleRim = css`
  box-shadow:
    inset 0 0 0 ${ofDial(RIM_RATIO)} var(${CHIP_ROLE_VAR}),
    0 8px 14px -10px ${color.shadowCast},
    0 2px 3px ${color.shadowContact};
`;

export const HoverAnchor = styled.button<{
  $radius: number;
  $diameter: number;
}>`
  ${orbit}
  padding: 0;
  border: none;
  background: transparent;
  cursor: pointer;
  z-index: ${LAYER.chip};
`;

export const Chip = styled.button<{
  $radius: number;
  $diameter: number;
  $inert: boolean;
  $rimmed: boolean;
}>`
  ${orbit}
  flex-direction: column;
  gap: ${ofDial(TYPE_RATIO.chipGap)};
  padding: 0;
  border: none;
  cursor: pointer;
  pointer-events: ${({ $inert }) => ($inert ? "none" : "auto")};
  z-index: ${LAYER.chip};
  font-family: ${font.family};
  font-size: ${ofDial(TYPE_RATIO.chip)};
  white-space: nowrap;
  font-weight: ${font.light};
  color: var(${DIAL_PROPERTY.chipForeground}, ${color.fg});
  ${glassBody}
  ${selectedRing}
  ${({ $rimmed }) => $rimmed && roleRim}
  background-color: var(${PLATE_PROPERTY.chipBase}, transparent);
  transition: filter ${duration.fast} ease;

  &[data-hovered] {
    filter: var(${DIAL_PROPERTY.chipHover}, none);
  }

  &:active {
    filter: var(${DIAL_PROPERTY.chipPressed}, brightness(1.25));
  }

  ${HoverAnchor}:active ~ &[data-hovered] {
    filter: var(${DIAL_PROPERTY.chipPressed}, none);
  }
`;

export const ChipLabel = styled.span`
  line-height: 0.9;
`;

export const ChipCaption = styled.span`
  max-width: ${CHIP_CAPTION_WIDTH};
  font-size: ${ofDial(TYPE_RATIO.chipCaption)};
  line-height: 1.1;
  text-align: center;
  text-wrap: balance;
  color: var(${DIAL_PROPERTY.chipForeground}, ${color.fgMuted});
`;
