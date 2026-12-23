import { describe, expect, it } from "vitest";

import { HISTORY_LIMIT } from "./constants";
import { canRedo, canUndo, emptyHistory, recorded, redone, undone } from "./history";

const OVER_LIMIT = HISTORY_LIMIT + 5;
const CUSTOM_LIMIT = 2;

describe("emptyHistory", () => {
  it("offers nothing to undo or redo", () => {
    const history = emptyHistory<number>();
    expect(canUndo(history)).toBe(false);
    expect(canRedo(history)).toBe(false);
  });
});

describe("recorded", () => {
  it("keeps the state it was given as the next one to undo", () => {
    const history = recorded(emptyHistory<number>(), 1);
    expect(canUndo(history)).toBe(true);
    expect(history.past).toEqual([1]);
  });

  it("forgets the redo branch once something new happens", () => {
    const stepped = undone(recorded(emptyHistory<number>(), 1), 2);
    expect(stepped && canRedo(stepped.history)).toBe(true);
    const next = stepped ? recorded(stepped.history, 3) : emptyHistory<number>();
    expect(canRedo(next)).toBe(false);
  });

  it("keeps only the most recent states past the limit", () => {
    let history = emptyHistory<number>();
    for (let n = 0; n < OVER_LIMIT; n += 1) history = recorded(history, n);
    expect(history.past).toHaveLength(HISTORY_LIMIT);
    expect(history.past[0]).toBe(OVER_LIMIT - HISTORY_LIMIT);
    expect(history.past.at(-1)).toBe(OVER_LIMIT - 1);
  });

  it("accepts a custom limit", () => {
    let history = emptyHistory<number>();
    for (let n = 0; n < OVER_LIMIT; n += 1) history = recorded(history, n, CUSTOM_LIMIT);
    expect(history.past).toEqual([OVER_LIMIT - 2, OVER_LIMIT - 1]);
  });
});

describe("undone", () => {
  it("returns nothing when there is nothing to undo", () => {
    expect(undone(emptyHistory<number>(), 1)).toBeNull();
  });

  it("hands back the previous state and keeps the current one for redo", () => {
    const step = undone(recorded(emptyHistory<number>(), 1), 2);
    expect(step?.value).toBe(1);
    expect(step?.history.future).toEqual([2]);
    expect(step?.history.past).toEqual([]);
  });
});

describe("redone", () => {
  it("returns nothing when there is nothing to redo", () => {
    expect(redone(emptyHistory<number>(), 1)).toBeNull();
  });

  it("walks forwards to the state that was undone", () => {
    const back = undone(recorded(emptyHistory<number>(), 1), 2);
    const forward = back ? redone(back.history, back.value) : null;
    expect(forward?.value).toBe(2);
    expect(forward?.history.past).toEqual([1]);
    expect(forward?.history.future).toEqual([]);
  });
});
