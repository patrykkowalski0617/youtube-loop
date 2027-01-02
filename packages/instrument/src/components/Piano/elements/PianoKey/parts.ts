import styled, { css } from "styled-components";

import { keyToneFill } from "#components/GuitarFretboard/colors";
import {
  baseChordMarkerSurface,
  borderHalo,
  HALO_BORDER,
  haloGeometry,
  keyTonalityHalo,
  stringMask,
} from "#components/GuitarFretboard/mixins";
import { instrumentElBRadius, notePill } from "#components/ui";
import { pianoColor } from "../../colors";
import {
  BLACK_KEY_HEIGHT,
  BLACK_KEY_WIDTH,
  BODY_RADIUS,
  KEY_BORDER,
  LABEL_INSET,
  MARKER_HEIGHT,
  MARKER_RADIUS,
  MARKER_WIDTH,
  WHITE_KEY_WIDTH,
} from "../../constants";

import { blackKeyShift, keySurface } from "./mixins";

const CANDIDATE_FRAME_ON_WHITE_STRENGTH = 0.6;
const blackKeyFaceWidth = `${BLACK_KEY_WIDTH}px + ${3 * KEY_BORDER}px`;
const frameOverWhiteKeys = `calc((${notePill.width} - (${blackKeyFaceWidth})) / 2)`;

const labelTop = `${BLACK_KEY_HEIGHT - LABEL_INSET}px - ${notePill.height}`;
const markerOverhang = `(${MARKER_HEIGHT}px - ${notePill.height}) / 2`;

interface KeyProps {
  $isWhite: boolean;
  $keyName: string;
}

export const Key = styled.div<KeyProps>`
  position: relative;
  ${({ $isWhite, $keyName }) => keySurface($isWhite, $keyName)}
`;

export const KeyWrapper = styled.div<KeyProps>`
  position: relative;
  ${({ $isWhite, $keyName }) =>
    $isWhite
      ? css`
          flex: 0 0 ${WHITE_KEY_WIDTH}px;
          padding-right: 1px;
        `
      : css`
          flex: 0 0 0;
          z-index: 10;
          ${blackKeyShift($keyName)}
        `}

  &:first-child ${Key} {
    border-radius: ${BODY_RADIUS} 0 ${instrumentElBRadius} ${instrumentElBRadius};

    &::before,
    &::after {
      display: none;
    }
  }

  &:last-child ${Key} {
    border-radius: 0 ${BODY_RADIUS} ${instrumentElBRadius} ${instrumentElBRadius};
  }
`;

export const Marker = styled.div<{ $isWhite: boolean }>`
  position: absolute;
  ${({ $isWhite }) =>
    $isWhite
      ? css`
          bottom: calc(${LABEL_INSET}px - ${markerOverhang});
        `
      : css`
          top: calc(${labelTop} - ${markerOverhang});
        `}
  left: ${({ $isWhite }) => ($isWhite ? "50%" : "0")};
  transform: translateX(-50%);
  width: ${MARKER_WIDTH}px;
  height: ${MARKER_HEIGHT}px;
  border-radius: ${MARKER_RADIUS};
  z-index: 30;
  ${baseChordMarkerSurface}
`;

const candidateFrameOnWhite = css`
  &::after {
    border-color: ${pianoColor.candidateFrame};
    opacity: ${CANDIDATE_FRAME_ON_WHITE_STRENGTH};
  }
`;

const candidateFrameOnBlack = css`
  ${candidateFrameOnWhite}

  &::after {
    z-index: -2;
  }

  &::before {
    ${haloGeometry}
    border: ${HALO_BORDER} solid ${keyToneFill};
    clip-path: inset(0 ${frameOverWhiteKeys});
    z-index: -1;
  }
`;

export const Chip = styled.div<{
  $isWhite: boolean;
  $isKeyNote: boolean;
  $isAvoidNote: boolean;
  $isGhost: boolean;
  $isCandidate: boolean;
  $isPressable: boolean;
}>`
  position: absolute;
  cursor: ${({ $isPressable }) => ($isPressable ? "pointer" : "default")};
  touch-action: manipulation;
  ${({ $isWhite }) =>
    $isWhite
      ? css`
          bottom: ${LABEL_INSET}px;
        `
      : css`
          top: calc(${labelTop});
        `}
  left: ${({ $isWhite }) => ($isWhite ? "50%" : "0")};
  transform: translateX(-50%);
  width: ${notePill.width};
  height: ${notePill.height};
  display: flex;
  align-items: center;
  justify-content: center;
  isolation: isolate;
  z-index: 40;

  ${({ $isKeyNote, $isAvoidNote }) => ($isKeyNote ? keyTonalityHalo(-1, $isAvoidNote) : "")}

  ${({ $isCandidate }) => ($isCandidate ? borderHalo(-1) : "")}

  ${({ $isCandidate, $isGhost, $isWhite }) => {
    if (!$isCandidate) return "";
    if ($isWhite) return candidateFrameOnWhite;
    return $isGhost ? "" : candidateFrameOnBlack;
  }}

  ${({ $isGhost, $isWhite }) =>
    $isGhost
      ? css`
          ${stringMask(-2)}

          ${
            $isWhite &&
            css`
              &::before {
                background: ${pianoColor.chipBacking};
              }
            `
          }
        `
      : ""}
`;
