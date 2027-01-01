import styled from "styled-components";
import { color, elevation, packageRoot, space } from "#components/ui";

import {
  DIAL_PROPERTY,
  DIAL_VIEWPORT_SHARE,
  GROOVE_WIDTH,
} from "./constants";
import { DIAL_MAX_SIZE } from "./footprint";
import { DIAL_SIZE_VAR } from "./geometry";
import { centred, dialSettlesIn, disc, plateMaterial } from "./mixins";

export const Wrapper = styled.div`
  ${packageRoot}
  ${DIAL_SIZE_VAR}: var(
    ${DIAL_PROPERTY.size},
    min(${DIAL_MAX_SIZE}px, ${DIAL_VIEWPORT_SHARE}vw)
  );
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  isolation: isolate;
  padding: ${space._2};
`;

export const Dial = styled.div`
  position: relative;
  user-select: none;
  -webkit-user-select: none;
  -webkit-tap-highlight-color: transparent;
  width: var(${DIAL_SIZE_VAR});
  height: var(${DIAL_SIZE_VAR});
  border-radius: 50%;
  ${dialSettlesIn}

  &[data-grabbable] {
    pointer-events: auto;
    cursor: grab;
    touch-action: none;
  }

  &[data-grabbable]:active {
    cursor: grabbing;
  }
  ${plateMaterial}
  box-shadow:
    inset 2px 2px 0 color-mix(in oklab, ${color.fg} 26%, transparent),
    inset -2px -2px 0 ${color.shadowCast},
    inset 0 -30px 50px -30px ${color.shadowCast},
    ${elevation("chordDial")};

  &[data-plate="lobed"] {
    background: none;
    backdrop-filter: none;
    box-shadow: none;
  }
`;

export const Groove = styled.div<{ $diameter: number }>`
  ${centred}
  ${disc}
  pointer-events: none;
  box-shadow: inset 1px 1px 1px
    color-mix(in oklab, ${color.void} 55%, transparent);

  &::before {
    content: "";
    position: absolute;
    inset: ${GROOVE_WIDTH}px;
    border-radius: 50%;
    box-shadow:
      -1px -1px 1px color-mix(in oklab, ${color.fg} 14%, transparent),
      inset -1px -1px 1px color-mix(in oklab, ${color.void} 30%, transparent);
  }
`;
