import { type JSX, useRef } from "react";

import { useHorizontalScroll } from "#hooks";

import { PianoFaces, PianoKey } from "./elements";
import { usePianoKeys } from "./hooks";
import * as S from "./parts";
import type { PianoProps } from "./types";

export function Piano(props: PianoProps): JSX.Element {
  const scrollRef = useRef<HTMLDivElement>(null);
  const keys = usePianoKeys(props);
  useHorizontalScroll(scrollRef);

  return (
    <S.Root>
      <S.Stand>
        <S.Scroll ref={scrollRef}>
          <S.Deck>
            <S.Body>
              <S.TopShadow />
              <S.SideShadow $side="left" />
              <S.SideShadow $side="right" />
              <S.Keys>
                {keys.map((model) => (
                  <PianoKey
                    key={model.noteId}
                    model={model}
                    events={props.noteEditing ? (props.events ?? null) : null}
                    isHovered={props.hoverNoteId === model.noteId}
                    onHover={props.onNoteHover}
                  />
                ))}
              </S.Keys>
            </S.Body>
            <PianoFaces keys={keys} />
          </S.Deck>
        </S.Scroll>
      </S.Stand>
    </S.Root>
  );
}
