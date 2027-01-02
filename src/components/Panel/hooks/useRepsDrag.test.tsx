// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";

import { defaultVideoSettings, MAX_LOOP_REPS, MIN_LOOP_REPS } from "@/core";
import { playerState, setLoopReps, setPlayerState } from "@/player";
import { installChromeMock, uninstallChromeMock } from "@/testing/chromeMock";
import { flushAsync } from "@/testing/flush";
import { dragTo, letGo, letPointersBeCaptured, press } from "@/testing/pointer";

import { useRepsDrag } from "./useRepsDrag";

const START = 5;

const clicked = vi.fn();

function Counter() {
  const { shown, consumeDrag, handlers } = useRepsDrag();
  return (
    <button
      {...handlers}
      onClick={() => {
        clicked(consumeDrag());
      }}
    >
      {shown}
    </button>
  );
}

const counter = () => screen.getByRole("button");
const reps = () => playerState().settings.loopReps;

beforeEach(() => {
  letPointersBeCaptured();
  installChromeMock();
  setPlayerState({ settings: defaultVideoSettings() });
  setLoopReps(START);
  render(<Counter />);
});

afterEach(async () => {
  cleanup();
  await act(flushAsync);
  setPlayerState({ settings: defaultVideoSettings() });
  uninstallChromeMock();
});

describe("useRepsDrag", () => {
  it("raises the count when dragged up and lowers it when dragged down", () => {
    press(counter(), { y: 500 });
    dragTo(counter(), { y: 440 });
    expect(reps()).toBeGreaterThan(START);
    expect(counter().textContent).toBe(String(reps()));
    dragTo(counter(), { y: 520 });
    expect(reps()).toBeLessThan(START);
    letGo(counter());
    dragTo(counter(), { y: 0 });
    expect(reps()).toBeLessThan(START);
    fireEvent.click(counter());
    expect(clicked).toHaveBeenLastCalledWith(true);
  });

  it("stays within its limits", () => {
    press(counter(), { y: 0 });
    dragTo(counter(), { y: -100_000 });
    expect(reps()).toBe(MAX_LOOP_REPS);
    dragTo(counter(), { y: 100_000 });
    expect(reps()).toBe(MIN_LOOP_REPS);
  });

  it("takes a small tremble for a click", () => {
    press(counter(), { y: 500 });
    dragTo(counter(), { y: 499 });
    letGo(counter());
    expect(reps()).toBe(START);
    fireEvent.click(counter());
    expect(clicked).toHaveBeenLastCalledWith(false);
  });

  it("steps with the arrow keys and leaves other keys alone", () => {
    fireEvent.keyDown(counter(), { key: "ArrowUp" });
    expect(reps()).toBe(START + 1);
    fireEvent.keyDown(counter(), { key: "ArrowDown" });
    fireEvent.keyDown(counter(), { key: "ArrowDown" });
    expect(reps()).toBe(START - 1);
    expect(fireEvent.keyDown(counter(), { key: "Tab" })).toBe(true);
    expect(reps()).toBe(START - 1);
  });
});
