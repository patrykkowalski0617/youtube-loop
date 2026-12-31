import { useRef } from "react";
import { describe, it, expect } from "vitest";
import { render, fireEvent } from "@testing-library/react";
import { useShineEffect } from "./useShineEffect";

function Harness({ isVisibleString }: { isVisibleString: boolean }) {
  const rowRef = useRef<HTMLDivElement | null>(null);
  const containerRef = useShineEffect(isVisibleString, rowRef);
  return (
    <div data-testid="row" ref={rowRef}>
      <div data-testid="container" ref={containerRef} />
    </div>
  );
}

describe("useShineEffect()", () => {
  it("should spawn two glow particles when the row is entered", () => {
    const { getByTestId } = render(<Harness isVisibleString={true} />);
    fireEvent.mouseEnter(getByTestId("row"));
    expect(
      getByTestId("container").querySelectorAll(".glow-particle"),
    ).toHaveLength(2);
  });

  it("should remove a particle once its animation ends", () => {
    const { getByTestId } = render(<Harness isVisibleString={true} />);
    fireEvent.mouseEnter(getByTestId("row"));
    const container = getByTestId("container");
    container
      .querySelectorAll(".glow-particle")
      .forEach((particle) => fireEvent.animationEnd(particle));
    expect(container.querySelectorAll(".glow-particle")).toHaveLength(0);
  });

  it("should not react to hover on a hidden string", () => {
    const { getByTestId } = render(<Harness isVisibleString={false} />);
    fireEvent.mouseEnter(getByTestId("row"));
    expect(
      getByTestId("container").querySelectorAll(".glow-particle"),
    ).toHaveLength(0);
  });
});
