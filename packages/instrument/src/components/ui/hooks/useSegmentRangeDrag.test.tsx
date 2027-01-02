import { afterEach, describe, expect, it, vi } from "vitest";

import { fireEvent, render, screen } from "@testing-library/react";

import type { SegmentRange } from "#types";

import { useSegmentRangeDrag } from "./useSegmentRangeDrag";

const SEGMENT_PX = 10;
const SEGMENTS = 10;

type Options = Partial<Parameters<typeof useSegmentRangeDrag>[0]>;

const placeSegment = (node: HTMLElement | null, index: number) => {
  if (!node) return;
  const start = index * SEGMENT_PX;
  node.getBoundingClientRect = () =>
    ({ left: start, top: start, width: SEGMENT_PX, height: SEGMENT_PX }) as DOMRect;
};

const mountTrack = (range: SegmentRange, options: Options = {}) => {
  const onChange = vi.fn<(range: SegmentRange) => void>();
  const onClick = vi.fn<(dragged: boolean) => void>();

  const Track = (props: { range: SegmentRange }) => {
    const { trackRef, onPointerDown, consumeDragFlag } = useSegmentRangeDrag({
      totalSegments: SEGMENTS,
      onChange,
      ...options,
      range: props.range,
    });
    return (
      <div
        data-testid="track"
        ref={trackRef}
        onPointerDown={onPointerDown}
        onClick={() => {
          onClick(consumeDragFlag());
        }}
      >
        {Array.from({ length: SEGMENTS }, (_, index) => (
          <i
            key={index}
            ref={(node) => {
              placeSegment(node, index);
            }}
          />
        ))}
      </div>
    );
  };

  const view = render(<Track range={range} />);
  return {
    onChange,
    onClick,
    track: screen.getByTestId("track"),
    unmount: view.unmount,
    setRange: (next: SegmentRange) => {
      view.rerender(<Track range={next} />);
    },
  };
};

const at = (segment: number) => ({
  clientX: segment * SEGMENT_PX,
  clientY: segment * SEGMENT_PX,
  button: 0,
  pointerId: 1,
});

const drag = (track: HTMLElement, from: number, to: number) => {
  fireEvent.pointerDown(track, at(from));
  fireEvent.pointerMove(window, at(to));
};

afterEach(() => {
  fireEvent.pointerUp(window);
});

describe("useSegmentRangeDrag", () => {
  it.each([
    ["the first segment", 2.5, 1.5, { start: 1, end: 6 }],
    ["the last segment", 6.5, 8.5, { start: 2, end: 8 }],
    ["the middle", 4.5, 6.5, { start: 4, end: 8 }],
  ])("moves what is held by %s", (_name, from, to, expected) => {
    const { track, onChange } = mountTrack({ start: 2, end: 6 });

    drag(track, from, to);

    expect(onChange).toHaveBeenLastCalledWith(expected);
  });

  it.each([
    ["the left third of a lone segment", { start: 4, end: 4 }, 4.2, 2.2, { start: 2, end: 4 }],
    ["the middle third of a lone segment", { start: 4, end: 4 }, 4.5, 2.5, { start: 2, end: 2 }],
    ["the right third of a lone segment", { start: 4, end: 4 }, 4.8, 6.8, { start: 4, end: 6 }],
    ["the outer half of the first of two", { start: 4, end: 5 }, 4.2, 2.2, { start: 2, end: 5 }],
    ["the inner half of the first of two", { start: 4, end: 5 }, 4.8, 2.8, { start: 2, end: 3 }],
    ["the inner half of the second of two", { start: 4, end: 5 }, 5.2, 7.2, { start: 6, end: 7 }],
    ["the outer half of the second of two", { start: 4, end: 5 }, 5.8, 7.8, { start: 4, end: 7 }],
  ])("takes hold by %s", (_name, range, from, to, expected) => {
    const { track, onChange } = mountTrack(range);

    drag(track, from, to);

    expect(onChange).toHaveBeenLastCalledWith(expected);
  });

  it("keeps a moved range whole at both ends of the track", () => {
    const { track, onChange } = mountTrack({ start: 2, end: 6 });

    drag(track, 4.5, 20);
    expect(onChange).toHaveBeenLastCalledWith({ start: 5, end: 9 });

    fireEvent.pointerMove(window, at(-20));
    expect(onChange).toHaveBeenLastCalledWith({ start: 0, end: 4 });
  });

  it("stops at the least span and marks the handle while it is pushed further", () => {
    const { track, onChange } = mountTrack({ start: 2, end: 6 }, { minSpan: 2 });

    drag(track, 2.5, 8.5);
    expect(onChange).toHaveBeenLastCalledWith({ start: 4, end: 6 });
    expect(track.classList.contains("at-min")).toBe(true);

    fireEvent.pointerMove(window, at(3.5));
    expect(track.classList.contains("at-min")).toBe(false);
  });

  it("stops the end at the least span too", () => {
    const { track, onChange } = mountTrack({ start: 2, end: 6 }, { minSpan: 2 });

    drag(track, 6.5, 0.5);

    expect(onChange).toHaveBeenLastCalledWith({ start: 2, end: 4 });
    expect(track.classList.contains("at-min")).toBe(true);
  });

  it("stops both edges at the greatest span", () => {
    const { track, onChange } = mountTrack({ start: 3, end: 6 }, { maxSpan: 4 });

    drag(track, 3.5, 0.5);
    expect(onChange).toHaveBeenLastCalledWith({ start: 2, end: 6 });
    fireEvent.pointerUp(window);

    drag(track, 6.5, 9.5);
    expect(onChange).toHaveBeenLastCalledWith({ start: 3, end: 7 });
  });

  it("measures a vertical track from top to bottom", () => {
    const { track, onChange } = mountTrack({ start: 2, end: 6 }, { orientation: "vertical" });

    fireEvent.pointerDown(track, { ...at(6.5), clientX: 0 });
    fireEvent.pointerMove(window, { ...at(8.5), clientX: 0 });

    expect(onChange).toHaveBeenLastCalledWith({ start: 2, end: 8 });
    expect(document.body.style.cursor).toBe("ns-resize");
  });

  it("reports only a range that differs from the current one", () => {
    const { track, onChange, setRange } = mountTrack({ start: 2, end: 6 });

    drag(track, 6.5, 8.5);
    setRange({ start: 2, end: 8 });
    fireEvent.pointerMove(window, at(8.6));

    expect(onChange).toHaveBeenCalledTimes(1);
  });

  it("leaves a press that barely moves as a click", () => {
    const { track, onChange, onClick } = mountTrack({ start: 2, end: 6 });

    drag(track, 6.5, 6.8);
    fireEvent.pointerUp(window);
    fireEvent.click(track);

    expect(track.hasAttribute("data-dragging")).toBe(false);
    expect(onChange).not.toHaveBeenCalled();
    expect(onClick).toHaveBeenLastCalledWith(false);
  });

  it("tells the click after a drag from a real one, once", () => {
    const { track, onClick } = mountTrack({ start: 2, end: 6 });

    drag(track, 6.5, 8.5);
    fireEvent.pointerUp(window);
    fireEvent.click(track);
    fireEvent.click(track);

    expect(onClick.mock.calls).toEqual([[true], [false]]);
  });

  it.each(["pointerUp", "pointerCancel"] as const)("lets go on %s", (release) => {
    const { track, onChange } = mountTrack({ start: 2, end: 6 });

    drag(track, 4.5, 5.5);
    expect(track.hasAttribute("data-dragging")).toBe(true);
    expect(document.body.style.cursor).toBe("grabbing");

    fireEvent[release](window);
    onChange.mockClear();
    fireEvent.pointerMove(window, at(8.5));

    expect(onChange).not.toHaveBeenCalled();
    expect(track.hasAttribute("data-dragging")).toBe(false);
    expect(document.body.style.cursor).toBe("");
  });

  it("does not take hold outside the range unless asked to", () => {
    const { track, onChange } = mountTrack({ start: 4, end: 6 });

    drag(track, 1.5, 0.5);

    expect(onChange).not.toHaveBeenCalled();
  });

  it.each([
    ["before", 1.5, 0.5, { start: 3, end: 6 }],
    ["after", 8.5, 9.5, { start: 4, end: 7 }],
  ])("takes hold of the nearer edge from %s the range when asked to", (_side, from, to, next) => {
    const { track, onChange } = mountTrack({ start: 4, end: 6 }, { grabFromOutside: true });

    drag(track, from, to);

    expect(onChange).toHaveBeenLastCalledWith(next);
  });

  it.each<[string, Options, number, number]>([
    ["when disabled", { disabled: true }, 0, 6.5],
    ["with another mouse button", {}, 2, 6.5],
    ["on the middle when moving is off", { disableMove: true }, 0, 4.5],
    ["on a track of one segment", { totalSegments: 1, grabFromOutside: true }, 0, 0.5],
    ["past the end of the track", { grabFromOutside: true }, 0, 12],
  ])("does not take hold %s", (_name, options, button, from) => {
    const { track, onChange } = mountTrack({ start: 2, end: 6 }, options);

    fireEvent.pointerDown(track, { ...at(from), button });
    fireEvent.pointerMove(window, at(from - 2));

    expect(onChange).not.toHaveBeenCalled();
    expect(track.hasAttribute("data-dragging")).toBe(false);
  });
});
