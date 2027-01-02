import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";

import { ChordDial } from "./ChordDial";

const DOMINANT = { musicKey: "C", baseChordKey: "BaseChord5" } as const;

const lit = (container: HTMLElement) =>
  container.querySelector("[aria-current]")?.textContent ?? null;

describe("ChordDial", () => {
  it("offers nothing to press", () => {
    render(<ChordDial musicKey="C" mode="ionian" chord={DOMINANT} />);

    expect(screen.queryByRole("button")).toBeNull();
  });

  it("follows the chord it is handed in the same render", () => {
    const { container, rerender } = render(
      <ChordDial musicKey="C" mode="ionian" playing />,
    );
    expect(lit(container)).toBeNull();

    rerender(
      <ChordDial musicKey="C" mode="ionian" chord={DOMINANT} playing />,
    );

    expect(lit(container)).toBe("V");
    expect(screen.getByText("C Major")).toBeDefined();
    expect(screen.queryByText("G7")).toBeNull();
  });

  it("marks a scale it is not sure of", () => {
    render(
      <ChordDial musicKey="C" mode="dorian" chord={DOMINANT} certain={false} />,
    );

    expect(screen.getByText("D Dorian?")).toBeDefined();
  });
});
