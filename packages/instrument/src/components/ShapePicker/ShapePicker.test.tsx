import { describe, expect, it, vi } from "vitest";
import { act, render, screen } from "@testing-library/react";

import { getSortedShapeOptions } from "#utils";

import { ShapePicker } from "./ShapePicker";

const renderPicker = (onShapePick = vi.fn()) =>
  render(
    <ShapePicker
      musicKey="C"
      baseChordKey="BaseChord1"
      selected={{ shapeKey: "M7", offset: 0 }}
      onShapePick={onShapePick}
    />,
  );

describe("ShapePicker", () => {
  it("renders every shape available for the chord it is handed", () => {
    renderPicker();

    const expected = getSortedShapeOptions("C", "BaseChord1");
    expect(expected.length).toBeGreaterThan(0);
    for (const option of expected) {
      expect(screen.getAllByText(option.labelShapeName).length).toBeGreaterThan(
        0,
      );
    }
  });

  it("titles the list", () => {
    renderPicker();

    expect(screen.getByText("Choose shape")).toBeTruthy();
  });

  it("leaves the title to the host when told to", () => {
    render(
      <ShapePicker
        musicKey="C"
        baseChordKey="BaseChord1"
        selected={null}
        showTitle={false}
      />,
    );

    expect(screen.queryByText("Choose shape")).toBeNull();
  });

  it("reports the shape that is pressed", () => {
    const onShapePick = vi.fn();
    renderPicker(onShapePick);
    const [first] = getSortedShapeOptions("C", "BaseChord1");

    act(() => screen.getAllByText(first.labelShapeName)[0].click());

    expect(onShapePick).toHaveBeenCalledWith({
      shapeKey: first.guitarShapeDataKey,
      offset: first.semitoneOffsetFromMajorRoot,
    });
  });
});
