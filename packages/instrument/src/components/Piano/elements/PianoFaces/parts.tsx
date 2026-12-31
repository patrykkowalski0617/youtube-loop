import styled, { css } from "styled-components";

import { pianoColor } from "../../colors";
import {
  BLACK_KEY_INSET,
  BLACK_KEY_WIDTH,
  BODY_HEIGHT,
  DEFAULT_EYE_DISTANCE,
  MOVEMENT_PROPERTY,
} from "../../constants";
import { KeyWrapper } from "../PianoKey/parts";

const tilt = `var(${MOVEMENT_PROPERTY.tilt}, 0deg)`;
const depth = `var(${MOVEMENT_PROPERTY.faceDepth}, 0px)`;
const eye = `var(${MOVEMENT_PROPERTY.eye}, ${DEFAULT_EYE_DISTANCE})`;
const blackScale = `calc(${eye} / (${eye} + ${BLACK_KEY_INSET} * sin(${tilt})))`;
const blackEdge = BODY_HEIGHT - BLACK_KEY_INSET;

const shade = (share: number) =>
  `color-mix(in oklab, ${pianoColor.key} ${share}%, ${pianoColor.dark})`;

const whiteRow = css`
  transform: translateY(calc(cos(${tilt}) * 100%));
`;

const blackRow = css`
  transform-origin: 50% 0;
  transform: translateY(calc(cos(${tilt}) * ${blackEdge}px * ${blackScale}))
    scale(${blackScale});
`;

const whiteFace = css`
  right: 1px;
  border-top: solid min(3px, calc(sin(${tilt}) * 12px)) ${shade(100)};
  background: linear-gradient(
    ${shade(37)},
    ${shade(52)} 35%,
    ${shade(56)} 80%,
    ${shade(47)}
  );
`;

const blackFace = css`
  width: ${BLACK_KEY_WIDTH}px;
  transform: translateX(-50%);
  border-top: solid min(1px, calc(sin(${tilt}) * 4px)) ${pianoColor.metal};
  background: linear-gradient(
    ${pianoColor.dark},
    color-mix(in oklab, ${pianoColor.metal} 20%, ${pianoColor.dark})
  );
`;

export const Faces = styled.div`
  position: absolute;
  inset: 0;
  pointer-events: none;
`;

export const Row = styled.div<{ $isWhite: boolean }>`
  position: absolute;
  inset: 0;
  display: flex;
  align-items: flex-start;
  padding: 0 2px;
  ${({ $isWhite }) => ($isWhite ? whiteRow : blackRow)}
`;

export const Slot = styled(KeyWrapper)`
  height: 0;
`;

export const Face = styled.div<{ $isWhite: boolean }>`
  position: absolute;
  top: 0;
  left: 0;
  box-sizing: border-box;
  height: calc(sin(${tilt}) * ${depth});
  border-radius: 0 0 2px 2px;
  ${({ $isWhite }) => ($isWhite ? whiteFace : blackFace)}
`;
