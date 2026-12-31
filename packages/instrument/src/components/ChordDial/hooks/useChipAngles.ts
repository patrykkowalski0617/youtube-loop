import { useEffect, useRef } from "react";

import { shortestAngleTo } from "#utils";

import { CHIP_MOVE_MS, DEGREES_PER_POSITION } from "../constants";
import { easeInOut } from "../helpers";
import { useChordDialApi } from "./useChordDial";
import { useDialChips } from "./useDialChips";

type Angles = Record<number, number>;

export const useChipAngles = () => {
  const dial = useChordDialApi();
  const chips = useDialChips();
  const targetKey = chips.map(({ id, slot }) => `${id}:${slot}`).join();
  const anglesRef = useRef<Angles>({});

  useEffect(() => {
    const targets: Angles = {};
    const from: Angles = {};

    for (const { id, slot } of chips) {
      const resting = slot * DEGREES_PER_POSITION;
      from[id] = anglesRef.current[id] ?? resting;
      targets[id] = shortestAngleTo(from[id], resting);
    }

    const ids = Object.keys(targets).map(Number);
    if (ids.every((id) => targets[id] === from[id])) {
      anglesRef.current = targets;
      dial.getState().setChipAngles(targets);
      return;
    }

    let frame = 0;
    const start = performance.now();

    const step = (now: number) => {
      const progress = Math.min(1, (now - start) / CHIP_MOVE_MS);
      const travelled = easeInOut(progress);
      const next: Angles = {};

      for (const id of ids) {
        next[id] = from[id] + (targets[id] - from[id]) * travelled;
      }

      anglesRef.current = next;
      dial.getState().setChipAngles(next);

      if (progress < 1) frame = requestAnimationFrame(step);
    };

    frame = requestAnimationFrame(step);

    return () => cancelAnimationFrame(frame);
  }, [targetKey]); // eslint-disable-line react-hooks/exhaustive-deps
};
