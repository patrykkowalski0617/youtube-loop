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

import { CHIP_ROLE_VAR } from "./constants";

const RIM_RATIO = 0.009;

const roleRim = css`
  box-shadow:
    inset 0 0 0 ${ofDial(RIM_RATIO)} var(${CHIP_ROLE_VAR}),
    0 8px 14px -10px ${color.shadowCast},
    0 2px 3px ${color.shadowContact};
`;

export const Chip = styled.div<{
  $radius: number;
  $diameter: number;
  $rimmed: boolean;
}>`
  ${orbit}
  flex-direction: column;
  gap: ${ofDial(TYPE_RATIO.chipGap)};
  pointer-events: none;
  z-index: ${LAYER.chip};
  font-family: ${font.family};
  font-size: ${ofDial(TYPE_RATIO.chip)};
  white-space: nowrap;
  font-weight: ${font.light};
  color: var(${DIAL_PROPERTY.chipForeground}, ${color.fg});
  ${glassBody}
  ${({ $rimmed }) => $rimmed && roleRim}
  background-color: var(${PLATE_PROPERTY.chipBase}, transparent);
  transition: filter ${duration.fast} ease;

  &[data-lit] {
    filter: var(${DIAL_PROPERTY.chipLit}, none);
  }
`;

export const ChipLabel = styled.span`
  line-height: 0.9;
`;
