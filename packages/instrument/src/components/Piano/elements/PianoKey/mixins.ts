import { css } from "styled-components";

import { instrumentElBRadius } from "#components/ui";

import { pianoColor } from "../../colors";
import {
  BLACK_KEY_HEIGHT,
  BLACK_KEY_WIDTH,
  DOUBLE_BLACK_OFFSET,
  KEY_BORDER,
  KEY_GAP,
  TRIPLE_BLACK_OFFSET,
  WHITE_KEY_HEIGHT,
} from "../../constants";

const baseCut = `${BLACK_KEY_WIDTH}px / 2 + ${KEY_GAP}px + 1px`;
const cut = (shift: number) => `calc(${baseCut} + ${shift}px + 1px)`;

const simpleCut = `calc(${baseCut} + 1px)`;
const wideCut = cut(DOUBLE_BLACK_OFFSET);
const widerCut = cut(TRIPLE_BLACK_OFFSET);
const narrowCut = cut(-DOUBLE_BLACK_OFFSET);
const narrowerCut = cut(-TRIPLE_BLACK_OFFSET);

const rightCut = (width: string) => css`
  &::before {
    right: -${KEY_BORDER}px;
    width: ${width};
    border-radius: 0 0 0 6px;
  }
`;

const leftCut = (width: string) => css`
  &::before {
    left: -${KEY_BORDER}px;
    width: ${width};
    border-radius: 0 0 6px 0;
  }
`;

const bothCuts = (left: string, right: string) => css`
  &::after {
    left: -${KEY_BORDER}px;
    width: ${left};
    border-radius: 0 0 6px 0;
  }

  &::before {
    right: -${KEY_BORDER}px;
    width: ${right};
    border-radius: 0 0 0 6px;
  }
`;

const singleCut = css`
  &::after {
    display: none;
  }
`;

const whiteCuts: Record<string, ReturnType<typeof css>> = {
  C: css`
    ${singleCut}
    ${rightCut(wideCut)}
  `,
  D: bothCuts(narrowCut, narrowCut),
  E: css`
    ${singleCut}
    ${leftCut(wideCut)}
  `,
  F: css`
    ${singleCut}
    ${rightCut(widerCut)}
  `,
  G: bothCuts(narrowerCut, simpleCut),
  A: bothCuts(simpleCut, narrowerCut),
  B: css`
    ${singleCut}
    ${leftCut(widerCut)}
  `,
};

const blackShifts: Record<string, number> = {
  "C#": -DOUBLE_BLACK_OFFSET,
  "D#": DOUBLE_BLACK_OFFSET,
  "F#": -TRIPLE_BLACK_OFFSET,
  "G#": 0,
  "A#": TRIPLE_BLACK_OFFSET,
};

export const blackKeyShift = (keyName: string) => css`
  transform: translateX(${blackShifts[keyName] ?? 0}px);
`;

const keyBase = css`
  display: flex;
  justify-content: center;
  border-radius: 0 0 ${instrumentElBRadius} ${instrumentElBRadius};
  background: color-mix(in oklab, ${pianoColor.key} 70%, ${pianoColor.accent});
`;

const pseudoBase = css`
  content: "";
  display: block;
  position: absolute;
  border: ${KEY_BORDER}px solid;
  border-radius: 0 0 ${instrumentElBRadius} ${instrumentElBRadius};
`;

const restingBorder = `color-mix(in oklab, ${pianoColor.accent} 70%, ${pianoColor.dark})`;

const cutGround = `color-mix(in oklab, ${pianoColor.metal} 15%, ${pianoColor.dark})`;

const whiteKey = (keyName: string) => css`
  ${keyBase}
  height: ${WHITE_KEY_HEIGHT}px;
  overflow: hidden;
  outline: 1px solid
    color-mix(in oklab, ${pianoColor.accent} 70%, ${pianoColor.edge});
  outline-offset: -1px;

  &::before,
  &::after {
    ${pseudoBase}
    height: calc(${BLACK_KEY_HEIGHT}px + ${KEY_GAP}px + 2px);
    background-color: ${cutGround};
    border-color: ${restingBorder};
    border-top-width: ${KEY_BORDER + 1}px;
    z-index: 1;
  }

  ${whiteCuts[keyName]}
`;

const blackKey = () => css`
  ${keyBase}
  height: ${BLACK_KEY_HEIGHT - 1}px;
  background: ${pianoColor.dark};

  &::before {
    ${pseudoBase}
    top: 0;
    width: ${BLACK_KEY_WIDTH}px;
    height: 100%;
    z-index: 9;
    background-color: ${pianoColor.dark};
    border-color: ${restingBorder};
    border-right-color: color-mix(
      in oklab,
      ${pianoColor.metal} 90%,
      ${pianoColor.dark}
    );
    border-left-width: 2px;
    box-shadow: 3px 3px 6px 3px
      color-mix(in oklab, ${pianoColor.dark} 90%, transparent);
  }
`;

export const keySurface = (isWhite: boolean, keyName: string) =>
  isWhite ? whiteKey(keyName) : blackKey();
