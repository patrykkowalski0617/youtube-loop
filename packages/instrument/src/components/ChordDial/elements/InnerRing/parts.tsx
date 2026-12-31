import styled, { css } from "styled-components";
import { color, duration, font } from "#components/ui";

import {
  DIAL_PROPERTY,
  KNURL_PITCH_DEGREES,
  LAYER,
  RING_PROPERTY,
  TYPE_RATIO,
} from "../../constants";
import { ofDial } from "../../geometry";
import { centred, disc, orbit, ringTurnsIn } from "../../mixins";

import { MUTED_NOTE_OPACITY, NOTE_RING_INNER_RADIUS } from "./constants";

const RECESSED_SHADOW = `inset 1px 1px 2px ${color.shadowCast}, inset -1px -1px 0 color-mix(in oklab, ${color.fg} 20%, transparent)`;

const annulus = css`
  mask-image: radial-gradient(
    circle,
    transparent 0 ${ofDial(NOTE_RING_INNER_RADIUS)},
    ${color.fg} ${ofDial(NOTE_RING_INNER_RADIUS)}
  );
`;

export const NoteRing = styled.div<{ $diameter: number; $rotation: number }>`
  ${disc}
  ${annulus}
  position: absolute;
  top: 50%;
  left: 50%;
  z-index: ${LAYER.noteRing};
  pointer-events: auto;
  cursor: grab;
  touch-action: none;
  transform: translate(-50%, -50%) rotate(${({ $rotation }) => $rotation}deg);
  backdrop-filter: var(${RING_PROPERTY.backdrop}, none);
  background: var(
    ${RING_PROPERTY.body},
    repeating-conic-gradient(
      from 0deg,
      color-mix(in oklab, ${color.fg} 9%, transparent) 0deg
        ${KNURL_PITCH_DEGREES / 2}deg,
      color-mix(in oklab, ${color.void} 30%, transparent)
        ${KNURL_PITCH_DEGREES / 2}deg ${KNURL_PITCH_DEGREES}deg
    ),
    color-mix(in oklab, ${color.fg} 8%, ${color.bg})
  );

  &:active {
    cursor: grabbing;
  }
`;

export const NoteWell = styled.div<{ $diameter: number }>`
  ${centred}
  ${disc}
  ${annulus}
  z-index: ${LAYER.noteWell};
  pointer-events: none;
  box-shadow:
    inset 2px 2px 4px ${color.shadowCast},
    inset -1px -1px 0 color-mix(in oklab, ${color.fg} 14%, transparent),
    0 1px 0 color-mix(in oklab, ${color.fg} 8%, transparent);
  background: radial-gradient(
    circle at 34% 16%,
    color-mix(in oklab, ${color.fg} 7%, transparent),
    transparent 62%
  );
`;

export const NoteWellCore = styled.div<{ $diameter: number }>`
  ${centred}
  ${disc}
  z-index: ${LAYER.noteWell};
  pointer-events: none;
  box-shadow:
    -1px -1px 0 color-mix(in oklab, ${color.fg} 20%, transparent),
    3px 3px 5px ${color.shadowCast};
`;

export const RingTurn = styled.div`
  position: absolute;
  inset: 0;
  pointer-events: none;
  transform-origin: 50% 50%;
  ${ringTurnsIn}
`;

export const Note = styled.div<{ $radius: number; $diameter: number }>`
  ${orbit}
  background: none;
  cursor: pointer;
`;

export const NoteFace = styled.div<{
  $diameter: number;
  $rotation: number;
  $isKeyRoot: boolean;
  $isMuted: boolean;
}>`
  ${disc}
  font-family: ${font.family};
  font-size: var(${DIAL_PROPERTY.noteSize}, ${ofDial(TYPE_RATIO.note)});
  transform: rotate(${({ $rotation }) => $rotation}deg);
  opacity: ${({ $isMuted }) => ($isMuted ? MUTED_NOTE_OPACITY : 1)};
  transition: opacity ${duration.base} ease;
  ${({ $isKeyRoot }) =>
    $isKeyRoot
      ? css`
          background: var(
            ${DIAL_PROPERTY.rootBackground},
            color-mix(in oklab, ${color.fg} 84%, ${color.bg})
          );
          color: var(${DIAL_PROPERTY.rootForeground}, ${color.bg});
          box-shadow: var(${DIAL_PROPERTY.rootShadow}, ${RECESSED_SHADOW});
        `
      : css`
          background: var(
            ${DIAL_PROPERTY.noteBackground},
            color-mix(in oklab, ${color.void} 22%, ${color.bg})
          );
          color: var(
            ${DIAL_PROPERTY.noteForeground},
            color-mix(in oklab, ${color.fg} 70%, transparent)
          );
          box-shadow: var(${DIAL_PROPERTY.noteShadow}, ${RECESSED_SHADOW});
        `}
`;
