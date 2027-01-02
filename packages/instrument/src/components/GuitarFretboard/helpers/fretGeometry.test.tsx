import { describe, expect, it } from "vitest";

import { numberOfFrets } from "../constants";

import { applySpacers, measureFrets } from "./fretGeometry";

const FRET_WIDTH = 40;
const LEFT_EDGE = 5;

const rect = (left: number, width: number) => () => ({ left, width }) as DOMRect;

const neck = (clientWidth: number, scrollLeft = 0) => {
  const container = document.createElement("div");
  container.innerHTML = `<div data-fb-content><i data-fb-spacer="leading"></i><i data-fb-spacer="trailing"></i></div>`;
  const content = container.querySelector("[data-fb-content]");
  if (!content) throw new Error("no neck");

  for (let fret = 0; fret < numberOfFrets; fret += 1) {
    const cell = document.createElement("i");
    cell.dataset.fret = String(fret);
    cell.getBoundingClientRect = rect(LEFT_EDGE + fret * FRET_WIDTH - scrollLeft, FRET_WIDTH);
    content.append(cell);
  }
  container.getBoundingClientRect = rect(LEFT_EDGE, clientWidth);
  content.getBoundingClientRect = rect(LEFT_EDGE - scrollLeft, numberOfFrets * FRET_WIDTH);
  Object.defineProperty(container, "clientWidth", { value: clientWidth });
  container.scrollLeft = scrollLeft;
  return container;
};

const spacerOf = (container: HTMLElement, side: string) =>
  container.querySelector<HTMLElement>(`[data-fb-spacer="${side}"]`)?.style.flexBasis;

describe("measureFrets", () => {
  it("finds the middle of the open string and the step between frets", () => {
    expect(measureFrets(neck(300))).toEqual({ fret0Center: 20, stride: FRET_WIDTH });
  });

  it("measures the same wherever the neck was scrolled to", () => {
    expect(measureFrets(neck(300, 130))).toEqual(measureFrets(neck(300)));
  });

  it("has nothing to say about a neck that is not drawn", () => {
    expect(measureFrets(document.createElement("div"))).toBeNull();
  });
});

describe("applySpacers", () => {
  it("leaves room for the first and the last range to reach the middle", () => {
    const container = neck(300);

    applySpacers(container, 5);

    expect(spacerOf(container, "leading")).toBe("50px");
    expect(spacerOf(container, "trailing")).toBe("50px");
  });

  it("adds nothing when the range is wider than half the view", () => {
    const container = neck(300);

    applySpacers(container, 10);

    expect(spacerOf(container, "leading")).toBe("0px");
  });
});
