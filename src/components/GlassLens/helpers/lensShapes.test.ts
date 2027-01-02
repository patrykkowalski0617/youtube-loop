// @vitest-environment jsdom
import { describe, expect, it } from "vitest";

import { LENS_SHAPES } from "./lensShapes";

const drawingOf = (image: string): Document =>
  new DOMParser().parseFromString(
    decodeURIComponent(image.slice(image.indexOf(",") + 1)),
    "image/svg+xml",
  );

const shapes = Object.entries(LENS_SHAPES);

describe("lens shapes", () => {
  it.each(shapes)("%s: both pictures are whole and as large as the glass", (_name, shape) => {
    for (const image of [shape.map, shape.rim]) {
      const drawing = drawingOf(image);
      expect(drawing.querySelector("parsererror")).toBeNull();
      expect(drawing.documentElement.getAttribute("width")).toBe(String(shape.width));
      expect(drawing.documentElement.getAttribute("height")).toBe(String(shape.height));
      for (const painted of drawing.querySelectorAll("[fill]")) {
        const gradient = painted.getAttribute("fill")?.slice("url(#".length, -1) ?? "";
        expect(drawing.getElementById(gradient)).not.toBeNull();
      }
    }
  });

  it.each(shapes)("%s: red bends the most, as in real glass", (_name, { bend }) => {
    expect(bend.red).toBeGreaterThan(bend.green);
    expect(bend.green).toBeGreaterThan(bend.blue);
  });

  it.each(shapes)("%s: the stops of every gradient go forwards", (_name, { map, rim }) => {
    for (const image of [map, rim])
      for (const gradient of drawingOf(image).querySelectorAll("linearGradient, radialGradient")) {
        const offsets = Array.from(gradient.children, (stop) =>
          Number(stop.getAttribute("offset")),
        );
        expect(offsets).toEqual([...offsets].sort((a, b) => a - b));
      }
  });
});
