// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";

import { cleanup, fireEvent, render, screen } from "@testing-library/react";

import { useDragHandle } from "./useDragHandle";

const stop = vi.fn();
const begin = vi.fn(() => stop);

function Window({ node }: { node: HTMLElement | null }) {
  const onMouseDown = useDragHandle(
    { current: node },
    (target) => target instanceof Element && target.matches("header"),
    begin,
  );
  return (
    <section onMouseDown={onMouseDown}>
      <header>title</header>
      <p>text</p>
    </section>
  );
}

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe("useDragHandle", () => {
  it("drags only by the handle", () => {
    const node = document.createElement("div");
    render(<Window node={node} />);
    fireEvent.mouseDown(screen.getByText("text"));
    expect(begin).not.toHaveBeenCalled();
    fireEvent.mouseDown(screen.getByText("title"));
    expect(begin).toHaveBeenCalledExactlyOnceWith(node, expect.anything());
  });

  it("ends a drag when another one begins or the window goes away", () => {
    const { unmount } = render(<Window node={document.createElement("div")} />);
    fireEvent.mouseDown(screen.getByText("title"));
    fireEvent.mouseDown(screen.getByText("title"));
    expect(stop).toHaveBeenCalledOnce();
    unmount();
    expect(stop).toHaveBeenCalledTimes(2);
  });

  it("does nothing before the window is there", () => {
    render(<Window node={null} />);
    fireEvent.mouseDown(screen.getByText("title"));
    expect(begin).not.toHaveBeenCalled();
  });
});
