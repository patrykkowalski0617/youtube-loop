import { act, type ReactNode } from "react";
import { describe, expect, it } from "vitest";
import { renderHook } from "@testing-library/react";

import { createFretboardController } from "../helpers/createFretboardController";
import {
  FretboardControllerContext,
  useFretboardController,
  useFretboardControllerApi,
} from "./useFretboardController";

const withController =
  (controller: ReturnType<typeof createFretboardController>) =>
  ({ children }: { children: ReactNode }) => (
    <FretboardControllerContext.Provider value={controller}>
      {children}
    </FretboardControllerContext.Provider>
  );

describe("useFretboardController", () => {
  it("returns the controller given to the provider", () => {
    const controller = createFretboardController();
    const { result } = renderHook(() => useFretboardControllerApi(), {
      wrapper: withController(controller),
    });
    expect(result.current).toBe(controller);
  });

  it("refuses to run outside a fretboard", () => {
    expect(() => renderHook(() => useFretboardControllerApi())).toThrow(
      "A fretboard part was rendered outside GuitarFretboard.",
    );
  });

  it("reads the selected value and follows its changes", () => {
    const controller = createFretboardController();
    const { result } = renderHook(
      () => useFretboardController((s) => s.frontIsA),
      { wrapper: withController(controller) },
    );
    expect(result.current).toBe(true);
    act(() => controller.getState().reveal());
    expect(result.current).toBe(false);
  });

  it("reads from its own board when two are mounted", () => {
    const first = createFretboardController();
    const second = createFretboardController();
    first.getState().reveal();
    const { result } = renderHook(
      () => useFretboardController((s) => s.frontIsA),
      { wrapper: withController(second) },
    );
    expect(result.current).toBe(true);
  });

  it("does not re-render when an unselected part of the state changes", () => {
    const controller = createFretboardController();
    let renders = 0;
    renderHook(
      () => {
        renders += 1;
        return useFretboardController((s) => s.frontIsA);
      },
      { wrapper: withController(controller) },
    );
    const before = renders;
    act(() => controller.getState().prepare(controller.getState().bufferA));
    act(() =>
      controller.getState().prepare({ ...controller.getState().bufferA }),
    );
    expect(renders).toBe(before);
  });
});
