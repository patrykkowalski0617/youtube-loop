import { css } from "styled-components";

import {
  color,
  dimTone,
  ember,
  notePill,
  PLAYED_TONE_PROPERTY,
  PLAYING_MARK_ATTRIBUTE,
} from "#components/ui";

import { MARK_GLOW, MARK_RING_PROPERTY, SWELL_SCALE } from "./constants";

export const markRing = `var(${MARK_RING_PROPERTY}, ${notePill.frame})`;

const frameShape = css`
  display: flex;
  align-items: center;
  justify-content: center;
  padding: ${markRing};
  background: transparent;
`;

const insetRing = (frameColor: string) => `inset 0 0 0 ${markRing} ${frameColor}`;

export const markFrame = (frameColor: string) => css`
  ${frameShape}
  box-shadow:
    ${insetRing(frameColor)},
    0 0 ${MARK_GLOW.near} color-mix(in oklab, ${frameColor} 50%, transparent),
    0 0 ${MARK_GLOW.far} color-mix(in oklab, ${frameColor} 26%, transparent);
`;

export const glowlessFrame = (frameColor: string) => css`
  ${frameShape}
  box-shadow: ${insetRing(frameColor)};
`;

export const splitFrame = (topColor: string, bottomColor: string) => css`
  ${frameShape}
  box-shadow:
    0 0 ${MARK_GLOW.near} color-mix(in oklab, ${topColor} 50%, transparent),
    0 0 ${MARK_GLOW.far} color-mix(in oklab, ${bottomColor} 40%, transparent);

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

const playedTone = `var(${PLAYED_TONE_PROPERTY})`;

export const playedFrames = css`
  [data-note-cell][${PLAYING_MARK_ATTRIBUTE}] & {
    ${markFrame(playedTone)}
  }

  [data-note-cell][${PLAYING_MARK_ATTRIBUTE}="chordA"] &,
  [data-note-cell][${PLAYING_MARK_ATTRIBUTE}="chordB"] & {
    ${glowlessFrame(dimTone(playedTone))}
  }
`;

export const swell = css`
  transform: scale(${SWELL_SCALE});
  transition: none;
`;

export const ownShadow = css`
  box-shadow:
    0 0 8px color-mix(in oklab, ${ember.glow} 18%, transparent),
    4px 3px 5px 1px color-mix(in oklab, ${color.black} 55%, transparent),
    inset 0 1px 0 color-mix(in oklab, ${color.white} 35%, transparent),
    inset 0 -1px 2px color-mix(in oklab, ${color.black} 22%, transparent);
`;
