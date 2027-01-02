import styled, { css } from "styled-components";

import { abyss, guitarColor } from "../../colors";
import {
  FRETBOARD_BOTTOM_CLIP,
  FRETBOARD_TOP_CLIP,
  NUT_SLOT_HEIGHTS,
  numberOfFrets,
  STRING_HEIGHTS,
  stringHeight,
  stringTop,
} from "../../constants";
import { FretWrapper } from "../FretboardCell/parts";

export const StringShadow = styled.div`
  position: absolute;
  left: calc(100% / ${numberOfFrets} + 1.5px);
  right: -30px;
  box-shadow: 0px 5px 3px 1px ${abyss()};
  pointer-events: none;
  z-index: 19;
`;

export const NutSlot = styled.div`
  position: absolute;
  left: calc(100% / ${numberOfFrets} - 14.5px);
  width: 16px;
  top: 50%;
  transform: translateY(-50%);
  border-radius: 2px;
  background: linear-gradient(
    180deg,
    ${abyss(0)} 0%,
    ${abyss(0.5)} 22%,
    ${abyss(0.92)} 46%,
    ${abyss(0.92)} 58%,
    ${abyss(0.45)} 76%,
    ${guitarColor.sheen.nut} 92%,
    ${abyss(0)} 100%
  );
  pointer-events: none;
  z-index: 21;
`;

export const FretboardRow = styled.div<{
  $isVisibleString: boolean;
}>`
  display: flex;
  flex-direction: row;
  position: relative;

  &:first-child {
    ${FretWrapper}:not(:first-child) {
      &::after {
        content: "";
        position: absolute;
        right: -3px;
        width: 5px;
        top: ${FRETBOARD_TOP_CLIP};
        height: calc(600% - ${FRETBOARD_TOP_CLIP} - ${FRETBOARD_BOTTOM_CLIP});
        border-radius: 2px;
        box-shadow: 4px 0px 5px 0px
          color-mix(in oklab, ${abyss()} 60%, transparent);
        clip-path: inset(0 -12px);
        z-index: 1;
        pointer-events: none;
      }

      &::before {
        content: "";
        height: 600%;
        width: 5px;
        border-radius: 2px;
        clip-path: inset(${FRETBOARD_TOP_CLIP} 0 ${FRETBOARD_BOTTOM_CLIP} 0);
        z-index: 2;
        pointer-events: none;
        background-image:
          linear-gradient(
            90deg,
            ${abyss(0.72)} 0%,
            ${abyss(0.4)} 16%,
            ${abyss(0.08)} 32%,
            ${guitarColor.sheen.bright} 44%,
            ${guitarColor.sheen.brightSoft} 56%,
            ${abyss(0.26)} 74%,
            ${abyss(0.66)} 100%
          ),
          linear-gradient(
            180deg,
            ${guitarColor.fret.top} ${FRETBOARD_TOP_CLIP},
            ${guitarColor.fret.high} calc(${FRETBOARD_TOP_CLIP} + 2px),
            ${guitarColor.fret.rim} calc(${FRETBOARD_TOP_CLIP} + 3.5px),
            ${guitarColor.fret.midHigh} 26%,
            ${guitarColor.fret.mid} 36%,
            ${guitarColor.fret.midLow} 52%,
            ${guitarColor.fret.low} 74%,
            ${guitarColor.fret.shadow} calc(100% - ${FRETBOARD_BOTTOM_CLIP} - 3.5px),
            ${guitarColor.fret.shadowDeep} calc(100% - ${FRETBOARD_BOTTOM_CLIP} - 2px),
            ${guitarColor.fret.base} calc(100% - ${FRETBOARD_BOTTOM_CLIP})
          );
        position: absolute;
        right: -3px;
      }
    }
  }

  ${({ $isVisibleString }) =>
    $isVisibleString
      ? css`
          &::before {
            content: "";
            position: absolute;
            left: 0px;
            right: -30px;
            display: block;
            background: ${guitarColor.string};
            z-index: 22;
          }
        `
      : ""}

  ${STRING_HEIGHTS.map(
    (height, index) => css`
      &:nth-child(${index + 1}) {
        &::before,
        ${StringShadow} {
          height: ${stringHeight(height)};
          top: ${stringTop(height)};
        }
      }
    `,
  )}

  ${NUT_SLOT_HEIGHTS.map(
    (height, index) => css`
      &:nth-child(${index + 1}) {
        ${NutSlot} {
          height: ${height};
        }
      }
    `,
  )}

`;
