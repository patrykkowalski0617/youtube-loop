import { createPressDrag, isFocused, upwards } from "@/components/ui";
import {
  nudgeValue,
  SCRUB_DEAD_ZONE_PX,
  type ScrubModifiers,
  type ScrubRange,
  scrubValue,
} from "@/core";

const DRAGGING_CLASS = "is-scrubbing";
const ARROW_UP = "ArrowUp";
const ARROW_DOWN = "ArrowDown";
const TOWARDS_MORE = 1;
const TOWARDS_LESS = -1;

export interface ScrubbableOptions {
  step: number;
  range?: ScrubRange;
  read: (text: string) => number;
  format: (value: number) => string;
  commit: (value: number) => void;
  onScrub?: (active: boolean) => void;
}

function apply(input: HTMLInputElement, value: number, options: ScrubbableOptions): void {
  input.value = options.format(value);
  options.commit(value);
}

export function makeScrubbable(input: HTMLInputElement, options: ScrubbableOptions): () => void {
  const controller = new AbortController();
  const { signal } = controller;
  const drag = createPressDrag(upwards, SCRUB_DEAD_ZONE_PX);
  let base = 0;
  let scrubbing = false;

  input.addEventListener(
    "pointerdown",
    (e) => {
      if (!drag.press(e, input)) return;
      e.preventDefault();
      base = options.read(input.value);
      scrubbing = false;
    },
    { signal },
  );

  input.addEventListener(
    "pointermove",
    (e) => {
      const deltaUp = drag.travelled(e);
      if (deltaUp === null) return;
      if (!scrubbing) options.onScrub?.(true);
      scrubbing = true;
      input.classList.add(DRAGGING_CLASS);
      e.preventDefault();
      apply(input, scrubValue(base, deltaUp, options.step, e, options.range), options);
    },
    { signal },
  );

  const nudge = (direction: number, modifiers: ScrubModifiers): void => {
    apply(
      input,
      nudgeValue(options.read(input.value), direction, options.step, modifiers, options.range),
      options,
    );
  };

  const endDrag = (e: PointerEvent): void => {
    if (!drag.release(e)) return;
    if (input.hasPointerCapture(e.pointerId)) input.releasePointerCapture(e.pointerId);
    input.classList.remove(DRAGGING_CLASS);
    if (scrubbing) {
      options.onScrub?.(false);
      e.preventDefault();
      return;
    }
    input.focus();
    input.select();
  };

  input.addEventListener("pointerup", endDrag, { signal });
  input.addEventListener("pointercancel", endDrag, { signal });

  input.addEventListener(
    "keydown",
    (e) => {
      if (e.key !== ARROW_UP && e.key !== ARROW_DOWN) return;
      e.preventDefault();
      nudge(e.key === ARROW_UP ? TOWARDS_MORE : TOWARDS_LESS, e);
    },
    { signal },
  );

  input.addEventListener(
    "wheel",
    (e) => {
      if (!isFocused(input)) return;
      e.preventDefault();
      nudge(e.deltaY < 0 ? TOWARDS_MORE : TOWARDS_LESS, e);
    },
    { passive: false, signal },
  );

  return () => {
    controller.abort();
  };
}
