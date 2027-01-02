import { css } from "styled-components";

import { blackShadow, guitarColor } from "./colors";
import {
  DEFAULT_WOOD_TEXTURE,
  numberOfFrets,
  WOOD_BRIGHTNESS,
  WOOD_SATURATION,
  WOOD_TEXTURE_VAR,
} from "./constants";

const headstockWidth = `calc((100% - 5px) / ${numberOfFrets} - 8px)`;

const fretboardCrown = `linear-gradient(
  180deg,
  ${blackShadow(0)} 0%,
  ${blackShadow(0)} 10%,
  ${blackShadow(0)} 38%,
  ${blackShadow(0.02)} 60%,
  ${blackShadow(0.06)} 82%,
  ${blackShadow(0.13)} 100%
)`;

export const woodFace = css`
  background-color: ${guitarColor.wood.base};
  background-image:
    linear-gradient(
      90deg,
      ${guitarColor.wood.headstock} 0,
      ${guitarColor.wood.headstock} calc(${headstockWidth} - 3px),
      ${guitarColor.wood.headstockFade} ${headstockWidth}
    ),
    ${fretboardCrown},
    linear-gradient(
      0deg,
      color-mix(in oklab, ${guitarColor.wood.sheenLow} 82%, transparent) 0%,
      color-mix(in oklab, ${guitarColor.wood.sheenMid} 24%, transparent) 60%,
      color-mix(in oklab, ${guitarColor.wood.sheenHigh} 78%, transparent) 90%,
      color-mix(in oklab, ${guitarColor.wood.sheenEdge} 40%, transparent) 100%
    ),
    var(${WOOD_TEXTURE_VAR}, url(${DEFAULT_WOOD_TEXTURE}));

  background-size: cover;
  background-blend-mode: normal, normal, overlay, overlay;
  filter: brightness(${WOOD_BRIGHTNESS}) saturate(${WOOD_SATURATION});
`;
