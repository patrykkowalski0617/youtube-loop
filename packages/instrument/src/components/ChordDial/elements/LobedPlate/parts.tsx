import styled, { css } from "styled-components";

import { PLATE_PROPERTY } from "#components/ChordDial/constants";
import { plateMaterial } from "#components/ChordDial/mixins";
import { color } from "#components/ui";

const overDial = css`
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
`;

export const Plate = styled.div`
  ${overDial}
  ${plateMaterial}
`;

export const Outline = styled.svg`
  ${overDial}
  overflow: visible;
`;

export const OutlinePath = styled.polygon`
  fill: none;
  stroke: var(${PLATE_PROPERTY.outline}, color-mix(in oklab, ${color.fg} 26%, transparent));
  stroke-width: 1px;
  vector-effect: non-scaling-stroke;
`;
