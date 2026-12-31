import { useEffect, type RefObject } from "react";

import { markToneColor, PLAYED_TONE_PROPERTY, PLAYING_MARK_ATTRIBUTE } from "#components/ui";

import { type FretboardController } from "../helpers/createFretboardController";
import type { NoteTone } from "../types";

const PLAYING_ATTRIBUTE = "data-playing";

const wearTheMark = (cell: Element, tone: NoteTone | null): void => {
  if (!(cell instanceof HTMLElement) || !tone) return;
  cell.setAttribute(PLAYING_MARK_ATTRIBUTE, tone);
  cell.style.setProperty(PLAYED_TONE_PROPERTY, markToneColor[tone]);
};

const dropTheMark = (cell: Element): void => {
  cell.removeAttribute(PLAYING_MARK_ATTRIBUTE);
  if (cell instanceof HTMLElement)
    cell.style.removeProperty(PLAYED_TONE_PROPERTY);
};

export const usePlayingNoteHighlight = (
  controller: FretboardController,
  rootRef: RefObject<HTMLElement | null>,
) => {
  useEffect(() => {
    let currentCell: string | null = null;
    let currentTone: NoteTone | null = null;

    const cellsAt = (key: string): Element[] =>
      Array.from(
        rootRef.current?.querySelectorAll(`[data-note-cell="${key}"]`) ?? [],
      );

    const write = (nextCell: string | null, nextTone: NoteTone | null) => {
      if (nextCell === currentCell && nextTone === currentTone) return;

      if (nextCell === currentCell && nextCell) {
        cellsAt(nextCell).forEach((cell) => {
          dropTheMark(cell);
          wearTheMark(cell, nextTone);
        });
        currentTone = nextTone;
        return;
      }

      if (currentCell)
        cellsAt(currentCell).forEach((cell) => {
          cell.removeAttribute(PLAYING_ATTRIBUTE);
          dropTheMark(cell);
        });
      if (nextCell)
        cellsAt(nextCell).forEach((cell) => {
          cell.setAttribute(PLAYING_ATTRIBUTE, "true");
          wearTheMark(cell, nextTone);
        });

      currentCell = nextCell;
      currentTone = nextTone;
    };

    const apply = () => {
      const { coordinate, tone } = controller.getState().playing;
      write(coordinate ? `${coordinate[0]}-${coordinate[1]}` : null, tone);
    };

    apply();

    const unsubscribePlaying = controller.subscribe((s) => s.playing, apply);

    const unsubscribeBuffers = controller.subscribe(
      (s) => [s.bufferA, s.bufferB, s.frontIsA] as const,
      () => {
        const cell = currentCell;
        const tone = currentTone;
        currentCell = null;
        write(cell, tone);
      },
      {
        equalityFn: (a, b) => a[0] === b[0] && a[1] === b[1] && a[2] === b[2],
      },
    );

    return () => {
      unsubscribePlaying();
      unsubscribeBuffers();
      write(null, null);
    };
  }, [controller, rootRef]);
};
