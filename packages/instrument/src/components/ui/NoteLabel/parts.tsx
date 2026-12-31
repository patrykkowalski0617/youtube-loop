import styled, { css } from "styled-components";
import { color, dimTone, ember, font, notePill, PLAYED_TONE_PROPERTY, PLAYING_MARK_ATTRIBUTE, WarningMark as WarningMarkBase } from "#components/ui";
import { keyToneFill } from "#components/GuitarFretboard/colors";
import type { NoteTone } from "#components/GuitarFretboard/types";
import { frameColor } from "./helpers";
import type { Variant } from "./NoteLabel";
import {
  ghostAvoidColor,
  GHOST_LABEL_STRENGTH,
  LEAD_ARROW_HALF_WIDTH,
  LEAD_ARROW_HEIGHT,
  noteCommon,
  ROLE_GHOST_STRENGTH,
  SWELL_SCALE,
} from "./constants";

const frameShape = css`
  display: flex;
  align-items: center;
  justify-content: center;
  padding: ${notePill.frame};
  background: transparent;
`;

const insetRing = (frameColor: string) =>
  `inset 0 0 0 ${notePill.frame} ${frameColor}`;

const markFrame = (frameColor: string) => css`
  ${frameShape}
  box-shadow:
    ${insetRing(frameColor)},
    0 0 6px color-mix(in oklab, ${frameColor} 50%, transparent),
    0 0 14px color-mix(in oklab, ${frameColor} 26%, transparent);
`;

const glowlessFrame = (frameColor: string) => css`
  ${frameShape}
  box-shadow: ${insetRing(frameColor)};
`;

const splitFrame = (topColor: string, bottomColor: string) => css`
  ${frameShape}
  box-shadow:
    0 0 6px color-mix(in oklab, ${topColor} 50%, transparent),
    0 0 14px color-mix(in oklab, ${bottomColor} 40%, transparent);

  &::before,
  &::after {
    content: "";
    position: absolute;
    inset: 0;
    border-radius: inherit;
    pointer-events: none;
  }

  &::before {
    box-shadow: ${insetRing(topColor)};
    clip-path: inset(0 0 50% 0);
  }

  &::after {
    box-shadow: ${insetRing(bottomColor)};
    clip-path: inset(50% 0 0 0);
  }
`;

export const Note = styled.div<{
  $isVisible: boolean;
  $variant: Variant;
  $hasOwnShadow: boolean;
  $roleColor?: string;
  $isAvoidNote?: boolean;
  $isActiveNonShapeNote?: boolean;
  $isGhostNote?: boolean;
}>`
  opacity: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: ${font.xl};
  font-weight: bold;
  z-index: 40;
  position: relative;
  color: ${color.void};
  ${({ $isVisible }) => css`
    opacity: ${$isVisible ? "1" : "0"};
  `}
  ${({ $variant, $hasOwnShadow }) =>
    $variant === "fretboard" &&
    css`
      display: flex;
      align-items: center;
      justify-content: center;
      flex-direction: row;
      ${noteCommon}
      border-color: ${color.void};
      height: ${notePill.height};
      width: ${notePill.width};
      border-radius: ${notePill.radius};
      ${$hasOwnShadow
        ? css`
            box-shadow:
              0 0 8px color-mix(in oklab, ${ember.glow} 18%, transparent),
              4px 3px 5px 1px
                color-mix(in oklab, ${color.black} 55%, transparent),
              inset 0 1px 0 color-mix(in oklab, ${color.white} 35%, transparent),
              inset 0 -1px 2px color-mix(in oklab, ${color.black} 22%, transparent);
          `
        : ""}
    `}

  ${({ $variant }) =>
    $variant === "piano" &&
    css`
      z-index: 40;
      ${noteCommon}
      top: 20px;
      transform: translateX(-50%);
      box-shadow: 1px 2px 3px 2px ${color.black};
    `}

  ${({ $isAvoidNote, $variant, $isGhostNote }) =>
    $isAvoidNote &&
    $variant === "fretboard" &&
    !$isGhostNote &&
    css`
      opacity: 0.75;
      background-color: color-mix(in oklab, ${color.warn} 50%, ${keyToneFill});
    `};

  ${({ $isActiveNonShapeNote }) =>
    $isActiveNonShapeNote &&
    css`
      opacity: 0.75;
      filter: brightness(0.75);
    `};

  ${({ $isGhostNote, $isAvoidNote }) =>
    $isGhostNote &&
    css`
      background-color: transparent;
      border: none;
      outline: none;
      box-shadow: none;
      color: color-mix(
        in oklab,
        ${$isAvoidNote ? ghostAvoidColor : color.white} ${GHOST_LABEL_STRENGTH},
        transparent
      );
    `};

  ${({ $roleColor, $isGhostNote }) =>
    $roleColor &&
    css`
      opacity: 1;
      color: ${color.void};
      background-color: ${$isGhostNote
        ? `color-mix(in oklab, ${$roleColor} ${ROLE_GHOST_STRENGTH}, transparent)`
        : $roleColor};
    `};
`;

export const WarningMark = styled(WarningMarkBase)`
  position: absolute;
  top: -6px;
  right: -6px;
  z-index: 70;
`;

const playedTone = `var(${PLAYED_TONE_PROPERTY})`;

const playedFrames = css`
  [data-note-cell][${PLAYING_MARK_ATTRIBUTE}] & {
    ${markFrame(playedTone)}
  }

  [data-note-cell][${PLAYING_MARK_ATTRIBUTE}="chordA"] &,
  [data-note-cell][${PLAYING_MARK_ATTRIBUTE}="chordB"] & {
    ${glowlessFrame(dimTone(playedTone))}
  }
`;

export const LeadArrow = styled.div<{ $color: string; $pointsUp: boolean }>`
  position: absolute;
  left: 50%;
  width: 0;
  height: 0;
  transform: translateX(-50%);
  border-left: ${LEAD_ARROW_HALF_WIDTH} solid transparent;
  border-right: ${LEAD_ARROW_HALF_WIDTH} solid transparent;
  pointer-events: none;
  ${({ $pointsUp, $color }) =>
    $pointsUp
      ? css`
          top: calc(-1 * ${LEAD_ARROW_HEIGHT});
          border-bottom: ${LEAD_ARROW_HEIGHT} solid ${$color};
        `
      : css`
          bottom: calc(-1 * ${LEAD_ARROW_HEIGHT});
          border-top: ${LEAD_ARROW_HEIGHT} solid ${$color};
        `}
`;

const swell = css`
  transform: scale(${SWELL_SCALE});
  transition: none;
`;

export const NoteWrapper = styled.div<{
  $topColor?: string;
  $bottomColor?: string;
  $tone?: NoteTone;
  $roleColor?: string;
  $isPlaying?: boolean;
  $isStill?: boolean;
}>`
  position: relative;
  border-radius: calc(${notePill.radius} + ${notePill.frame});
  ${({ $isPlaying }) => $isPlaying && swell};

  [data-note-cell][data-playing] & {
    ${swell}
  }

  ${({ $isStill }) =>
    $isStill &&
    css`
      &,
      [data-note-cell][data-playing] & {
        transform: none;
      }
    `};
  ${({ $topColor, $bottomColor, $tone, $roleColor }) => {
    if ($topColor && $bottomColor) return splitFrame($topColor, $bottomColor);
    if (!$tone) return "";
    if ($tone === "chordA" || $tone === "chordB")
      return glowlessFrame(dimTone(frameColor[$tone]));
    return markFrame($roleColor ?? frameColor[$tone]);
  }}
  ${playedFrames}
`;
