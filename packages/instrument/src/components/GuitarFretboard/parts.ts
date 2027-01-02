import styled, { css } from "styled-components";

import { breakPoint, elevation, packageRoot } from "#components/ui";

import { blackShadow, guitarColor } from "./colors";
import {
  ENTRANCE_PROPERTY,
  FRETBOARD_BOTTOM_CLIP,
  FRETBOARD_TOP_CLIP,
  FRETBOARD_WIDTH,
  fretboardLPadding,
  fretboardRPadding,
  NECK_BACK_OVERLAP,
  NECK_DEPTH_PROPERTY,
} from "./constants";
import { woodFace } from "./woodFace";

const fretboardRadius = "12px";
const fretboardTopClip = FRETBOARD_TOP_CLIP;
const fretboardBottomClip = FRETBOARD_BOTTOM_CLIP;

const GLOW_ROOM = "16px";

const neckDepth = `var(${NECK_DEPTH_PROPERTY}, 0px)`;
const neckOverlap = `min(${NECK_BACK_OVERLAP}, ${neckDepth})`;

export const FretboardNotScrollableWrapper = styled.div`
  ${packageRoot}
  display: flex;
  flex-direction: row;
  justify-content: center;
  max-width: 100vw;
`;

export const InstrumentScrollWrapper = styled.div`
  overflow-x: auto;
  padding-block: ${GLOW_ROOM};
  margin-block: -${GLOW_ROOM};
  pointer-events: none;
  > * {
    pointer-events: var(--instrument-hit, auto);
  }
  scrollbar-width: none;
  position: relative;
  z-index: 2;
  min-width: 0;
  max-width: 100%;
  @media (max-width: 1400px) {
    mask-image: linear-gradient(
      to right,
      transparent,
      ${guitarColor.shared.background} 10px,
      ${guitarColor.shared.background} calc(100% - 10px),
      transparent
    );
  }
  ${breakPoint.mobileOnly(css`
    display: flex;
    flex-direction: row;
    align-items: flex-start;
  `)}
`;

export const ScrollContent = styled.div`
  display: contents;
  ${breakPoint.mobileOnly(css`
    display: flex;
    flex-direction: column;
    flex: 0 0 auto;
  `)}
`;

export const ScrollSpacer = styled.div`
  display: none;
  ${breakPoint.mobileOnly(css`
    display: block;
    flex: 0 0 0;
  `)}
`;

export const Board = styled.div`
  animation: var(${ENTRANCE_PROPERTY.board}, none);
  transform-origin: var(${ENTRANCE_PROPERTY.boardOrigin}, 50% 50%);
`;

export const FretboardWrapper = styled.div`
  padding: 8px 0 20px 10px;
  position: relative;
  margin-left: auto;
  overflow: hidden;
  width: calc(${FRETBOARD_WIDTH} - ${fretboardLPadding});
`;

export const FretboardShadow = styled.div`
  left: 10px;
  right: calc(${fretboardRPadding} - 15px);
  top: ${fretboardTopClip};
  bottom: ${fretboardBottomClip};
  position: absolute;
  z-index: 16;
  pointer-events: none;
  border-radius: ${fretboardRadius};
  box-shadow: ${elevation("fretboard")};
`;

export const Fretboard = styled.div`
  user-select: none;
  position: relative;
  z-index: 1;
  width: 100%;
  padding-right: ${fretboardRPadding};
  touch-action: pan-x;

  &::before {
    border-radius: ${fretboardRadius};
    content: "";
    position: absolute;
    top: ${fretboardTopClip};
    bottom: ${fretboardBottomClip};
    right: calc(${fretboardRPadding} - 15px);
    left: 10px;
    ${woodFace}
    box-shadow:
      inset 0 10px 16px -12px ${guitarColor.wood.crownSheen},
      inset 0 -14px 20px -12px ${blackShadow(0.7)},
      inset 14px 0 26px -14px ${blackShadow(0.65)},
      inset -14px 0 26px -14px ${blackShadow(0.5)};
  }

  &::after {
    content: "";
    position: absolute;
    z-index: -1;
    top: calc(100% - ${fretboardBottomClip} - ${neckOverlap});
    height: calc(${neckDepth} + ${neckOverlap});
    right: calc(${fretboardRPadding} - 15px);
    left: 10px;
    border-radius: 0 0 14px 14px / 0 0 100% 100%;
    background: linear-gradient(
      ${guitarColor.wood.sheenLow},
      ${guitarColor.wood.base} 35%,
      ${guitarColor.wood.headstock} 75%,
      ${blackShadow(1)}
    );
    pointer-events: none;
  }
`;

export const Overlay = styled.div`
  position: absolute;
  inset: 0 ${fretboardRPadding} 0 0;
  overflow: hidden;
  pointer-events: none;
  z-index: 50;
`;
