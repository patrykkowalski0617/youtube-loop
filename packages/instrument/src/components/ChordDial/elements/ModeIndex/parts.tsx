import styled from "styled-components";
import { color, duration } from "#components/ui";

import { LAYER } from "../../constants";
import { ofDial } from "../../geometry";
import { pointerTurnsIn } from "../../mixins";

import {
  POINTER_LENGTH,
  POINTER_REACH,
  POINTER_WIDTH,
} from "./constants";

export const PointerSwing = styled.div`
  position: absolute;
  inset: 0;
  pointer-events: none;
  transform-origin: 50% 50%;
  ${pointerTurnsIn}
`;

export const Pointer = styled.div<{ $angle: number }>`
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%) rotate(${({ $angle }) => $angle}deg)
    translateY(calc(${ofDial(POINTER_REACH)} * -1));
  z-index: ${LAYER.pointer};
  width: ${ofDial(POINTER_WIDTH)};
  height: ${ofDial(POINTER_LENGTH)};
  pointer-events: none;
  filter: drop-shadow(0 0 1px ${color.fg})
    drop-shadow(1px 2px 3px ${color.shadowCast});
  transition: transform ${duration.base} ease;

  &::before {
    content: "";
    position: absolute;
    inset: 0;
    clip-path: polygon(50% 0, 0 100%, 100% 100%);
    background: linear-gradient(
      160deg,
      color-mix(in oklab, ${color.fg} 22%, ${color.black}),
      ${color.black} 60%
    );
  }
`;
