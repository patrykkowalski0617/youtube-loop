import type { CSSProperties } from "react";

import { WOOD_TEXTURE_VAR } from "../constants";
import type { FretboardLook } from "../types";
import { paletteOverrideVars } from "./paletteVars";

export const fretboardThemeStyle = ({
  theme,
  woodTexture,
}: FretboardLook): CSSProperties | undefined => {
  const vars = {
    ...(theme ? paletteOverrideVars(theme) : {}),
    ...(woodTexture
      ? { [WOOD_TEXTURE_VAR]: `url(${JSON.stringify(woodTexture)})` }
      : {}),
  };
  return Object.keys(vars).length > 0 ? (vars as CSSProperties) : undefined;
};
