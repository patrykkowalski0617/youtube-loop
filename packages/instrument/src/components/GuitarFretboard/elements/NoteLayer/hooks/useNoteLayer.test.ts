import { beforeEach, describe, expect, it } from "vitest";
import { renderHook } from "@testing-library/react";

import {
  FretboardHarness,
  resetFretboardHarness,
  useFretboardHarness,
} from "#test/fretboardHarness";
import { useNoteLayer } from "./useNoteLayer";

const context = () =>
  renderHook(() => useNoteLayer(), { wrapper: FretboardHarness }).result
    .current.context;

beforeEach(resetFretboardHarness);

describe("when the fretboard hides the shape", () => {
  it("hides it when the view asks for a hidden shape", () => {
    useFretboardHarness.setState({ shapeHidden: true });

    expect(context().shapeHidden).toBe(true);
  });

  it("shows it by default", () => {
    expect(context().shapeHidden).toBe(false);
  });

  it("shows it again once the view stops hiding it", () => {
    useFretboardHarness.setState({ shapeHidden: true });
    useFretboardHarness.setState({ shapeHidden: false });

    expect(context().shapeHidden).toBe(false);
  });
});
