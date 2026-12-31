import styled, { css } from "styled-components";
import { breakPoint } from "#components/ui";
import { guitarColor } from "#components/GuitarFretboard/colors";
import { MARKER_PROPERTY } from "../../constants";

const gripColor = `var(${MARKER_PROPERTY.grip}, var(${MARKER_PROPERTY.text}, ${guitarColor.shared.foreground}))`;

export const RangeGrips = styled.div`
  position: absolute;
  top: 0;
  bottom: 0;
  z-index: 31;
  pointer-events: none;
  opacity: 0;
`;

const grip = css`
  position: absolute;
  top: 50%;
  transform: translate(-50%, -50%);
`;

export const EndGrip = styled.span<{
  $side: "left" | "right";
  $inset: number;
}>`
  ${grip}
  left: ${({ $side, $inset }) =>
    $side === "left" ? `${$inset}px` : `calc(100% - ${$inset}px)`};
  width: 6px;
  height: 12px;
  border-left: 2px solid ${gripColor};
  border-right: 2px solid ${gripColor};
`;

export const MoveGrip = styled.span`
  ${grip}
  width: 8px;
  height: 14px;
  background-image: radial-gradient(
    circle,
    ${gripColor} 1.2px,
    transparent 1.6px
  );
  background-size: 4px 5px;
  ${breakPoint.mobileOnly(css`
    display: none;
  `)}
`;
