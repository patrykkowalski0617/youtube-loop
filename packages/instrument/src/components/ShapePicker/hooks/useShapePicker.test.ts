import { describe, expect, it, vi } from "vitest";
import { act, renderHook } from "@testing-library/react";

import { getSortedShapeOptions } from "#utils";

import type { ShapePickerProps } from "../types";
import { useShapePicker } from "./useShapePicker";

const PROPS: ShapePickerProps = {
  musicKey: "C",
  baseChordKey: "BaseChord1",
  selected: { shapeKey: "M7", offset: 0 },
};

const render = (props: Partial<ShapePickerProps> = {}) =>
  renderHook(() => useShapePicker({ ...PROPS, ...props })).result.current;

const selectedValues = (props: Partial<ShapePickerProps> = {}) =>
  render(props)
    .displayOptions.filter((option) => option.isSelected)
    .map((option) => option.value);

describe("useShapePicker", () => {
  it("lists the shapes of the chord it is handed", () => {
    const values = render().displayOptions.map((option) => option.value);

    expect(values.length).toBeGreaterThan(0);
    expect(
      getSortedShapeOptions("C", "BaseChord1").map((option) => option.value),
    ).toEqual(expect.arrayContaining(values));
  });

  it("follows the chord function it is handed", () => {
    const tonic = render().displayOptions.map((option) => option.value);
    const relativeMinor = render({
      baseChordKey: "BaseChord6",
    }).displayOptions.map((option) => option.value);

    expect(relativeMinor).not.toEqual(tonic);
    expect(
      getSortedShapeOptions("C", "BaseChord6").map((option) => option.value),
    ).toEqual(expect.arrayContaining(relativeMinor));
  });

  it("shows each duplicate on its own row unless asked to merge them", () => {
    const separate = render().displayOptions;
    const merged = render({ aggregateDuplicates: true }).displayOptions;

    expect(merged.length).toBeLessThan(separate.length);
    expect(separate.every((option) => option.members.length === 1)).toBe(true);
  });

  it("lists nothing until a chord is handed", () => {
    expect(render({ baseChordKey: null }).displayOptions).toEqual([]);
  });

  it("lights the shape it is handed as selected", () => {
    expect(selectedValues()).toEqual(["M7|0"]);
  });

  it("lights nothing for the right shape at the wrong offset", () => {
    expect(selectedValues({ selected: { shapeKey: "M7", offset: 5 } })).toEqual(
      [],
    );
  });

  it("lights nothing when no catalogued shape is selected", () => {
    expect(selectedValues({ selected: null })).toEqual([]);
  });

  it("reports a picked shape as a key and an offset", () => {
    const onShapePick = vi.fn();
    const { handleSelectShape } = render({ onShapePick });

    act(() => handleSelectShape("m7|9"));

    expect(onShapePick).toHaveBeenCalledWith({ shapeKey: "m7", offset: 9 });
  });
});
