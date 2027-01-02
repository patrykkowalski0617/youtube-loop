// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { cleanup, fireEvent, render, screen } from "@testing-library/react";

import { dragTo, interrupt, letGo, press } from "@/testing/pointer";

import { useSwapDrag } from "./useSwapDrag";

const FAR = 400;

const onSwap = vi.fn();
const onClick = vi.fn();

function Board({ enabled = true }: { enabled?: boolean }) {
  const startDrag = useSwapDrag("top", enabled, onSwap);
  return (
    <div data-testid="board" onPointerDown={startDrag} onClick={onClick}>
      <div data-testid="strip" data-fb-strip="" />
    </div>
  );
}

const board = () => screen.getByTestId("board");

beforeEach(() => {
  vi.useFakeTimers();
  vi.clearAllMocks();
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

describe("useSwapDrag", () => {
  it("swaps once when dragged past the other board, and back when returned", () => {
    render(<Board />);
    press(board(), { y: 20 });
    dragTo(window, { y: FAR });
    dragTo(window, { y: FAR + 30 });
    expect(onSwap).toHaveBeenCalledOnce();
    expect(board().style.transform).toBe(`translateY(${FAR + 10}px)`);
    dragTo(window, { y: 0 });
    expect(onSwap).toHaveBeenCalledTimes(2);
    letGo(window);
  });

  it("rests where it was let go and does not take the release for a click", () => {
    render(<Board />);
    press(board());
    dragTo(window, { y: FAR });
    letGo(window);
    expect(onSwap).toHaveBeenCalledOnce();
    expect(board().style.transform).toBe("");
    expect(board().hasAttribute("data-dragging")).toBe(false);
    fireEvent.click(board());
    expect(onClick).not.toHaveBeenCalled();
    vi.runAllTimers();
    fireEvent.click(board());
    expect(onClick).toHaveBeenCalledOnce();
  });

  it("puts the boards back when the drag is interrupted", () => {
    render(<Board />);
    press(board());
    dragTo(window, { y: FAR });
    interrupt(window);
    expect(onSwap).toHaveBeenCalledTimes(2);
  });

  it("does not start from the strip, with another button, or when switched off", () => {
    const { rerender } = render(<Board />);
    press(screen.getByTestId("strip"));
    dragTo(window, { y: FAR });
    press(board(), { button: 2 });
    dragTo(window, { y: FAR });
    rerender(<Board enabled={false} />);
    press(board());
    dragTo(window, { y: FAR });
    expect(onSwap).not.toHaveBeenCalled();
  });
});
