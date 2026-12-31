import { type JSX, useRef } from "react";

import { useHorizontalScroll } from "#hooks";

import * as S from "./parts";

import { usePianoKeys } from "./hooks";

import { PianoKey } from "./elements";

import type { PianoProps } from "./types";

export function Piano(props: PianoProps): JSX.Element {
  const scrollRef = useRef<HTMLDivElement>(null);
  const keys = usePianoKeys(props);
  useHorizontalScroll(scrollRef);

  return (
    <S.Root>
      <S.Stand>
        <S.Scroll ref={scrollRef}>
          <S.Body>
            <S.TopShadow />
            <S.SideShadow $side="left" />
            <S.SideShadow $side="right" />
            <S.Keys>
              {keys.map((model) => (
                <PianoKey key={model.noteId} model={model} />
              ))}
            </S.Keys>
          </S.Body>
        </S.Scroll>
      </S.Stand>
    </S.Root>
  );
}
