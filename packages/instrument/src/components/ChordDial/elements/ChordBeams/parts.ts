import styled, { css } from "styled-components";

import { duration } from "#components/ui";
import { LAYER } from "../../constants";
import { warmsUp } from "../../mixins";

import { LIT_BRIGHTNESS, LIT_GAIN, LIT_SATURATION } from "./constants";

const layer = `
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  overflow: visible;
`;

const lampBlend = css`
  mix-blend-mode: screen;

  [data-plate="lobed"] & {
    mix-blend-mode: normal;
  }
`;

export const BeamLayer = styled.svg`
  ${layer}
  z-index: ${LAYER.beam};
  ${lampBlend}
`;

export const RimLayer = styled.svg`
  ${layer}
  z-index: ${LAYER.rim};
  ${lampBlend}
`;

export const Lamp = styled.g`
  --lamp-opacity: var(--lamp-base);
  opacity: var(--lamp-opacity);
  transition: opacity ${duration.base} ease;

  ${warmsUp}

  &[data-lit] {
    --lamp-opacity: min(1, calc(var(--lamp-base) * ${LIT_GAIN}));
    filter: brightness(${LIT_BRIGHTNESS}) saturate(${LIT_SATURATION});
  }

  &[data-dark] {
    --lamp-opacity: 0;
  }
`;
