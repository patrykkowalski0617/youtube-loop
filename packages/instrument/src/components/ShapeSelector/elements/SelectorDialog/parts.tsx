import * as Dialog from "@radix-ui/react-dialog";
import styled, { keyframes } from "styled-components";

import {
  color,
  duration,
  ease,
  element,
  elevation,
  font,
  HAIRLINE_TOP_SHADOW,
  packageRoot,
  radius,
  space,
  stillWhenReducedMotion,
  zIndex,
} from "#components/ui";

const fadeIn = keyframes`
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
`;

const riseIn = keyframes`
  from {
    opacity: 0;
    transform: translate(-50%, -48%) scale(0.97);
  }
  to {
    opacity: 1;
    transform: translate(-50%, -50%) scale(1);
  }
`;

export const Row = styled.div`
  ${packageRoot}
  display: flex;
  justify-content: center;
  padding: ${space._4} ${space._4} 0;
`;

export const Trigger = styled.button`
  display: inline-flex;
  align-items: center;
  gap: ${space._2};
  min-height: ${element.heightLg};
  max-width: 100%;
  padding: 0 ${space._4};
  font-family: ${font.family};
  font-size: ${font.lg};
  color: ${color.fg};
  background: linear-gradient(160deg, ${color.surfaceHover}, ${color.surface});
  border: 1px solid ${color.borderRaised};
  border-right-color: ${color.borderShade};
  border-bottom-color: ${color.borderShade};
  border-radius: ${radius.md};
  box-shadow: ${HAIRLINE_TOP_SHADOW}, ${elevation("shapeSelector")};
  cursor: pointer;
  touch-action: manipulation;
  transition:
    filter ${duration.fast} ${ease.out},
    box-shadow ${duration.fast} ${ease.out};

  @media (hover: hover) {
    &:hover:not(:disabled) {
      filter: brightness(1.12);
    }
  }

  &:active:not(:disabled) {
    filter: brightness(0.92);
    box-shadow: ${HAIRLINE_TOP_SHADOW}, ${elevation("shapeSelectorPressed")};
  }

  &:focus-visible {
    outline: 2px solid ${color.focusRing};
    outline-offset: 2px;
  }

  &:disabled {
    cursor: default;
    opacity: 0.5;
  }
`;

export const RootNote = styled.span`
  opacity: 0.5;
`;

export const Placeholder = styled.span`
  color: ${color.fgMuted};
`;

export const Overlay = styled(Dialog.Overlay)`
  ${packageRoot}
  position: fixed;
  inset: 0;
  z-index: ${zIndex.dialogOverlay};
  background: ${color.scrim};
  animation: ${fadeIn} ${duration.fast} ${ease.out};
  ${stillWhenReducedMotion}
`;

export const Content = styled(Dialog.Content)`
  ${packageRoot}
  position: fixed;
  top: 50%;
  left: 50%;
  z-index: ${zIndex.dialog};
  width: min(420px, calc(100vw - 2 * ${space._4}));
  transform: translate(-50%, -50%);
  animation: ${riseIn} ${duration.fast} ${ease.out};
  ${stillWhenReducedMotion}

  &:focus {
    outline: none;
  }
`;

export const HiddenTitle = styled(Dialog.Title)`
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
`;

export const Close = styled(Dialog.Close)`
  position: absolute;
  z-index: 1;
  top: ${space._2};
  right: ${space._2};
  display: flex;
  align-items: center;
  justify-content: center;
  width: ${element.heightSm};
  height: ${element.heightSm};
  border: none;
  border-radius: ${radius.sm};
  background: transparent;
  color: ${color.fgMuted};
  cursor: pointer;
  transition:
    background ${duration.fast} ease,
    color ${duration.fast} ease;

  @media (hover: hover) {
    &:hover {
      background: ${color.stateHover};
      color: ${color.fg};
    }
  }

  &:focus-visible {
    outline: 2px solid ${color.focusRing};
    outline-offset: 2px;
  }
`;

export const CloseGlyph = styled.svg`
  width: 16px;
  height: 16px;
  fill: none;
  stroke: currentcolor;
  stroke-width: 1.5;
  stroke-linecap: round;
`;
