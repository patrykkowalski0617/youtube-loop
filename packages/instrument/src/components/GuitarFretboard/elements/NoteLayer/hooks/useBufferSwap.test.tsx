import { act } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { render } from "@testing-library/react";

import { createFretboardController } from "#components/GuitarFretboard/helpers/createFretboardController";
import { FretboardControllerContext } from "#components/GuitarFretboard/hooks";

import { HIDDEN_BUFFER_OPACITY, VISIBLE_BUFFER_OPACITY } from "../constants";
import { useBufferSwap } from "./useBufferSwap";

function Harness() {
  const { layerARef, layerBRef } = useBufferSwap();

  return (
    <div>
      <div data-testid="layer-a" ref={layerARef} />
      <div data-testid="layer-b" ref={layerBRef} />
    </div>
  );
}

let controller = createFretboardController();

const mount = () => {
  const { getByTestId, unmount } = render(
    <FretboardControllerContext.Provider value={controller}>
      <Harness />
    </FretboardControllerContext.Provider>,
  );

  return {
    layerA: getByTestId("layer-a"),
    layerB: getByTestId("layer-b"),
    unmount,
  };
};

const reveal = () => act(() => controller.getState().reveal());

beforeEach(() => {
  controller = createFretboardController();
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe("useBufferSwap", () => {
  it("shows the front layer as soon as the fretboard is drawn", () => {
    const { layerA, layerB } = mount();

    expect(layerA.style.opacity).toBe(VISIBLE_BUFFER_OPACITY);
    expect(layerB.style.opacity).toBe(HIDDEN_BUFFER_OPACITY);
  });

  it("starts on whichever layer was already in front", () => {
    controller.setState({ frontIsA: false });
    const { layerA, layerB } = mount();

    expect(layerA.style.opacity).toBe(HIDDEN_BUFFER_OPACITY);
    expect(layerB.style.opacity).toBe(VISIBLE_BUFFER_OPACITY);
  });

  it("swaps the two layers over when the freshly painted one is revealed", () => {
    const { layerA, layerB } = mount();

    reveal();

    expect(layerA.style.opacity).toBe(HIDDEN_BUFFER_OPACITY);
    expect(layerB.style.opacity).toBe(VISIBLE_BUFFER_OPACITY);
  });

  it("swaps back and forth for as long as the fretboard keeps repainting", () => {
    const { layerA } = mount();

    reveal();
    reveal();

    expect(layerA.style.opacity).toBe(VISIBLE_BUFFER_OPACITY);
  });

  it("keeps the back layer barely painted rather than gone, so it can still be measured", () => {
    const { layerB } = mount();

    expect(Number(layerB.style.opacity)).toBeGreaterThan(0);
    expect(Number(layerB.style.opacity)).toBeLessThan(0.01);
  });

  it("lets go of the buffer when the fretboard goes away", () => {
    const unsubscribe = vi.fn();
    vi.spyOn(controller, "subscribe").mockReturnValue(unsubscribe);
    const { unmount } = mount();

    unmount();

    expect(unsubscribe).toHaveBeenCalled();
  });
});
