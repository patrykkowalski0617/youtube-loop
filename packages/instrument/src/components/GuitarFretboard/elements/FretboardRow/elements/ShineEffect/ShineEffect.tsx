import { type RefObject, type JSX } from "react";
import * as S from "./parts";
import { useShineEffect } from "./hooks/useShineEffect";

interface ShineEffectProps {
  isVisibleString: boolean;
  rowRef: RefObject<HTMLDivElement | null>;
}

export function ShineEffect({
  isVisibleString,
  rowRef,
}: ShineEffectProps): JSX.Element {
  const containerRef = useShineEffect(isVisibleString, rowRef);

  return <S.GlowContainer ref={containerRef} />;
}
