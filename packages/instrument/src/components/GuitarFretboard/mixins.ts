import { css } from "styled-components";

import { notePill } from "#components/ui";
import {
  abyss,
  blackShadow,
  guitarColor,
  keyToneAvoidFill,
  keyToneFill,
} from "./colors";

const STRING_MASK_STRENGTH = 0.62;

export const haloGeometry = css`
  content: "";
  position: absolute;
  inset: 0;
  margin: auto;
  width: ${notePill.width};
  height: ${notePill.height};
  border-radius: ${notePill.radius};
  opacity: 0.3;
  pointer-events: none;
`;

export const keyTonalityHalo = (zIndex: number, isAvoidNote = false) => css`
  &::after {
    ${haloGeometry}
    background: ${isAvoidNote ? keyToneAvoidFill : keyToneFill};
    z-index: ${zIndex};
  }
`;

export const stringMask = (zIndex: number) => css`
  &::before {
    ${haloGeometry}
    opacity: 1;
    background: ${abyss(STRING_MASK_STRENGTH)};
    z-index: ${zIndex};
  }
`;

export const HALO_BORDER = "1.5px";

export const borderHalo = (zIndex: number) => css`
  &::after {
    ${haloGeometry}
    border: ${HALO_BORDER} solid ${keyToneFill};
    z-index: ${zIndex};
  }
`;

export const baseChordMarkerSurface = css`
  background: ${guitarColor.marker.surface};
  border: 1px solid ${guitarColor.marker.border};
  box-shadow:
    inset 0 2px 5px -1px ${guitarColor.marker.innerShadow},
    inset 0 -1px 0 ${guitarColor.marker.innerLight},
    inset 0 0 8px -2px ${guitarColor.marker.innerGlow},
    0 0 0 1.5px ${guitarColor.marker.rim},
    0 2px 4px ${blackShadow(0.6)};
`;
