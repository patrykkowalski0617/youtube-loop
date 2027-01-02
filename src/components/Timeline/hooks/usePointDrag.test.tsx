// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";

import { defaultVideoSettings } from "@/core";
import { playerState, setPlayerState } from "@/player";
import { installChromeMock, uninstallChromeMock } from "@/testing/chromeMock";
import { flushAsync } from "@/testing/flush";
import { dragTo, interrupt, letGo, letPointersBeCaptured, press } from "@/testing/pointer";
import { evenGrid } from "@/testing/songs";

import { usePointDrag } from "./usePointDrag";

const WIDTH = 1000;
const DURATION = 100;
const POINT = { id: "a", time: 50, state: null };

const clicked = vi.fn();

function Marker() {
  const { draggedTo, consumeDrag, handlers } = usePointDrag(POINT, DURATION);
  return (
    <div data-testid="strip">
      <div>
        <button
          {...handlers}
          onClick={() => {
            clicked(consumeDrag());
          }}
        >
          {draggedTo ?? "still"}
        </button>
      </div>
    </div>
  );
}

const marker = () => screen.getByRole("button");
const pointTime = () => playerState().settings.points[0]?.time;

beforeEach(() => {
  letPointersBeCaptured();
  installChromeMock();
  setPlayerState({ settings: { ...defaultVideoSettings(), points: [POINT] } });
  render(<Marker />);
  screen.getByTestId("strip").getBoundingClientRect = () => new DOMRect(0, 0, WIDTH, 10);
});

afterEach(async () => {
  cleanup();
  await act(flushAsync);
  setPlayerState({ settings: defaultVideoSettings() });
  uninstallChromeMock();
});

describe("usePointDrag", () => {
  it("shows the new place while dragging and moves the point on release", () => {
    press(marker(), { x: 500 });
    dragTo(marker(), { x: 600 });
    expect(marker().textContent).toBe("60");
    expect(pointTime()).toBe(50);
    letGo(marker());
    expect(pointTime()).toBe(60);
    expect(marker().textContent).toBe("still");
  });

  it("takes a small tremble for a click, and tells a drag from one once", () => {
    press(marker(), { x: 500 });
    dragTo(marker(), { x: 502 });
    letGo(marker());
    expect(pointTime()).toBe(50);
    fireEvent.click(marker());
    expect(clicked).toHaveBeenLastCalledWith(false);
    press(marker(), { x: 500 });
    dragTo(marker(), { x: 600 });
    letGo(marker());
    fireEvent.click(marker());
    expect(clicked).toHaveBeenLastCalledWith(true);
    fireEvent.click(marker());
    expect(clicked).toHaveBeenLastCalledWith(false);
  });

  it("snaps to the beats, unless Alt is held", () => {
    act(() => {
      const { settings } = playerState();
      setPlayerState({ settings: { ...settings, grid: evenGrid(50, 2) } });
    });
    press(marker(), { x: 500 });
    dragTo(marker(), { x: 613 });
    expect(marker().textContent).toBe("62");
    dragTo(marker(), { x: 613, altKey: true });
    expect(marker().textContent).toBe("61.3");
    letGo(marker());
  });

  it("leaves the point when the drag is interrupted or made with another button", () => {
    press(marker(), { x: 500 });
    dragTo(marker(), { x: 600 });
    interrupt(marker());
    press(marker(), { x: 500, button: 2 });
    dragTo(marker(), { x: 600 });
    letGo(marker());
    expect(pointTime()).toBe(50);
  });
});
