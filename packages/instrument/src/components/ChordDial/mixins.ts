import { css, keyframes } from "styled-components";

import {
  color,
  ease,
  settleFrames,
  stillWhenReducedMotion,
} from "#components/ui";

import {
  DEGREES_PER_POSITION,
  ENTRANCE,
  HUB_PRESS_SCALE,
  PLATE_PROPERTY,
} from "./constants";
import { ofDial } from "./geometry";

export interface OrbitProps {
  $radius: number;
  $diameter: number;
}

export const disc = css<{ $diameter: number }>`
  width: ${({ $diameter }) => ofDial($diameter)};
  height: ${({ $diameter }) => ofDial($diameter)};
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
`;

export const centred = css`
  position: absolute;
  top: 50%;
  left: 50%;
  translate: -50% -50%;
`;

export const plateMaterial = css`
  backdrop-filter: var(${PLATE_PROPERTY.backdrop}, none);
  background: var(
    ${PLATE_PROPERTY.body},
    repeating-conic-gradient(
      from 0deg,
      color-mix(in oklab, ${color.fg} 4%, transparent) 0deg 0.6deg,
      transparent 0.6deg 3deg
    ),
    radial-gradient(
      circle at 34% 16%,
      color-mix(in oklab, ${color.fg} 14%, ${color.bg}),
      color-mix(in oklab, ${color.fg} 4%, ${color.bg}) 60%,
      ${color.bg} 100%
    )
  );
`;

export const orbit = css<OrbitProps>`
  ${disc}
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%)
    rotate(calc(var(--point-index) * ${DEGREES_PER_POSITION}deg))
    translateY(calc(${({ $radius }) => ofDial($radius)} * -1))
    rotate(calc(var(--point-index) * ${-DEGREES_PER_POSITION}deg));
`;

const duringEntrance = (rules: ReturnType<typeof css>) => css`
  [data-entrance] & {
    ${rules}
  }
`;

export const dialSettlesIn = duringEntrance(css`
  animation: ${settleFrames} ${ENTRANCE.stageDuration}ms ${ease.inOut}
    ${ENTRANCE.dialStart}ms backwards;
  ${stillWhenReducedMotion}
`);

const turnIn = keyframes`
  from {
    rotate: var(--entrance-turn);
  }
  to {
    rotate: 0deg;
  }
`;

const nudge = keyframes`
  from {
    rotate: 0deg;
  }
  50% {
    rotate: var(--entrance-turn);
  }
  to {
    rotate: 0deg;
  }
`;

const warmUp = keyframes`
  0%,
  22% {
    opacity: 0;
  }
  26% {
    opacity: calc(var(--lamp-opacity) * 0.8);
  }
  32% {
    opacity: 0;
  }
  48% {
    opacity: calc(var(--lamp-opacity) * 0.4);
  }
  54% {
    opacity: 0;
  }
  to {
    opacity: var(--lamp-opacity);
  }
`;

const turnsAt = (
  frames: ReturnType<typeof keyframes>,
  turn: number,
  delay: number,
) =>
  duringEntrance(css`
    --entrance-turn: ${turn}deg;
    animation: ${frames} ${ENTRANCE.stageDuration}ms ${ease.inOut} ${delay}ms
      backwards;
    ${stillWhenReducedMotion}
  `);

export const pointerTurnsIn = turnsAt(
  turnIn,
  -ENTRANCE.pointerTurn,
  ENTRANCE.pointerStart,
);

export const ringTurnsIn = turnsAt(
  nudge,
  ENTRANCE.ringTurn,
  ENTRANCE.ringStart,
);

export const warmsUp = duringEntrance(css`
  animation: ${warmUp} ${ENTRANCE.stageDuration}ms ${ease.out}
    calc(${ENTRANCE.lampStart}ms + var(--lamp-delay)) backwards;
  ${stillWhenReducedMotion}
`);

const press = keyframes`
  from {
    scale: 1;
  }
  50% {
    scale: ${HUB_PRESS_SCALE};
  }
  to {
    scale: 1;
  }
`;

export const hubPressesIn = duringEntrance(css`
  animation: ${press} ${ENTRANCE.stageDuration}ms ${ease.inOut}
    ${ENTRANCE.pointerStart}ms backwards;
  ${stillWhenReducedMotion}
`);
