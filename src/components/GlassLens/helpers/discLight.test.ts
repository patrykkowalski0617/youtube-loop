// @vitest-environment jsdom
import { describe, expect, it } from "vitest";

import { DIAL_MAX_SIZE } from "@patryk/instrument/dialFootprint";

import { DISC_LIGHT, type LensLayer } from "./discLight";
import { DISC_CENTRE, DISC_RADIUS } from "./discPlate";

const layers: LensLayer[] = [...DISC_LIGHT.lamps, DISC_LIGHT.glint];

const drawingOf = ({ image }: LensLayer): Document =>
  new DOMParser().parseFromString(
    decodeURIComponent(image.slice(image.indexOf(",") + 1)),
    "image/svg+xml",
  );

const arcsOf = (layer: LensLayer): string[] =>
  Array.from(drawingOf(layer).querySelectorAll("path"), (path) => path.getAttribute("d") ?? "");

describe("the light in the disc", () => {
  it.each(layers.map((layer) => [layer.name, layer] as const))(
    "draws the %s light whole, with a blur for every arc",
    (_name, layer) => {
      const drawing = drawingOf(layer);
      expect(drawing.querySelector("parsererror")).toBeNull();
      expect(drawing.documentElement.getAttribute("width")).toBe(String(DIAL_MAX_SIZE));
      for (const path of drawing.querySelectorAll("path")) {
        const blur = path.getAttribute("filter")?.slice("url(#".length, -1) ?? "";
        expect(drawing.getElementById(blur)?.querySelector("feGaussianBlur")).not.toBeNull();
      }
    },
  );

  it("keeps every arc on the disc", () => {
    for (const arc of layers.flatMap(arcsOf)) {
      const [, x, y] = /^M ([\d.]+) ([\d.]+)/.exec(arc) ?? [];
      const reach = Math.hypot(Number(x) - DISC_CENTRE, Number(y) - DISC_CENTRE);
      expect(reach).toBeGreaterThan(0);
      expect(reach).toBeLessThan(DISC_RADIUS);
    }
  });

  it("takes the long way round only for the ring of the glint", () => {
    const isLong = (arc: string): boolean => arc.includes(" 0 1 1 ");
    expect(DISC_LIGHT.lamps.flatMap(arcsOf).some(isLong)).toBe(false);
    expect(arcsOf(DISC_LIGHT.glint).filter(isLong)).toHaveLength(1);
  });
});
