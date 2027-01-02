import styled, { css } from "styled-components";

import { breakPoint, font, space } from "#components/ui";
import { guitarColor } from "../../colors";
import {
  FRET_NUMBERS_ROW_HEIGHT,
  FRETBOARD_WIDTH,
  NUMBERS_VISIBILITY_PROPERTY,
} from "../../constants";
import { fretboardLPadding, fretboardRPadding } from "../../constants";

export const FretNumbers = styled.div`
  display: flex;
  flex-direction: row;
  align-items: flex-end;
  height: ${FRET_NUMBERS_ROW_HEIGHT};
  width: calc(${FRETBOARD_WIDTH} - ${fretboardLPadding});
  padding-right: ${fretboardRPadding};
  padding-left: 10px;
  padding-bottom: ${space._1};
  pointer-events: none;
  user-select: none;
  visibility: var(${NUMBERS_VISIBILITY_PROPERTY}, inherit);

  ${breakPoint.desktop(css`
    display: none;
  `)}
`;

export const FretNumber = styled.div`
  flex: 1 1 0;
  display: flex;
  align-items: flex-end;
  justify-content: center;
  font-size: ${font.xs};
  font-weight: ${font.normal};
  line-height: 1;
  color: ${guitarColor.shared.foreground};
  opacity: 0.35;
`;
