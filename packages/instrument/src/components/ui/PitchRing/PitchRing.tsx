import { type JSX } from "react";

import * as S from "./parts";

export function PitchRing(): JSX.Element {
  return <S.Ring aria-hidden data-pitch-ring />;
}
