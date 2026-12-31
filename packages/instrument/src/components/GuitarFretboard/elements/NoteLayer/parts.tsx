import styled, { css } from "styled-components";

import { fretboardRPadding } from "../../parts";
import { borderHalo, keyTonalityHalo, stringMask } from "../../mixins";
import { HIDDEN_BUFFER_OPACITY } from "./constants";

const overlayGeometry = css`
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  padding-right: ${fretboardRPadding};
  display: flex;
  flex-direction: column;
  pointer-events: none;
  transform: translateZ(0);
  will-change: opacity;
  opacity: ${HIDDEN_BUFFER_OPACITY};
`;

export const NoteOverlay = styled.div`
  ${overlayGeometry}
  z-index: 40;
`;

export const MarkerOverlay = styled.div`
  ${overlayGeometry}
  z-index: 21;
`;

export const NoteRow = styled.div`
  display: flex;
  flex-direction: row;
`;

export const NoteFret = styled.div<{
  $isVisibleString: boolean;
  $isInKeyTonality: boolean;
  $isBorderCell: boolean;
  $isAvoidNote: boolean;
  $masksString: boolean;
}>`
  height: 100%;
  width: 100%;
  padding: 2px;
  display: ${({ $isVisibleString }) => ($isVisibleString ? "flex" : "none")};
  justify-content: center;
  align-items: center;
  position: relative;
  isolation: isolate;
  z-index: 32;

  ${({ $isInKeyTonality, $isVisibleString, $isAvoidNote }) =>
    $isInKeyTonality && $isVisibleString
      ? keyTonalityHalo(-1, $isAvoidNote)
      : ""}

  ${({ $isBorderCell }) => ($isBorderCell ? borderHalo(-1) : "")}

  ${({ $masksString }) => ($masksString ? stringMask(-2) : "")}
`;
