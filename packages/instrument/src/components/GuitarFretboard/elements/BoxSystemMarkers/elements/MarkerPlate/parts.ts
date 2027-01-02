import styled, { css } from "styled-components";

import { guitarColor } from "#components/GuitarFretboard/colors";
import { MARKER_PROPERTY } from "#components/GuitarFretboard/elements/BoxSystemMarkers/constants";

const overStrip = css`
  position: absolute;
  top: 0;
  left: 0;
  pointer-events: none;
`;

export const Glass = styled.div`
  ${overStrip}
  width: 100%;
  height: 100%;
  background: var(
    ${MARKER_PROPERTY.plate},
    color-mix(in oklab, ${guitarColor.shared.foreground} 9%, transparent)
  );
  backdrop-filter: var(${MARKER_PROPERTY.backdrop}, none);
`;

export const Edge = styled.svg`
  ${overStrip}
  overflow: visible;
`;

export const EndRim = styled.path`
  fill: none;
  stroke: var(
    ${MARKER_PROPERTY.grip},
    var(${MARKER_PROPERTY.text}, ${guitarColor.shared.foreground})
  );
  stroke-width: 3;
  stroke-linecap: round;
`;

export const EdgeLine = styled.path`
  fill: none;
  stroke: var(
    ${MARKER_PROPERTY.outline},
    color-mix(in oklab, ${guitarColor.shared.foreground} 20%, transparent)
  );
  stroke-width: 1;
`;
