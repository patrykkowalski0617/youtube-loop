import { DIAL_MAX_SIZE } from "@patryk/instrument/dialFootprint";

export type LensShapeName = "disc" | "bar" | "tile";

interface LensShape {
  width: number;
  height: number;
  bend: { red: number; green: number; blue: number };
  map: string;
  rim: string;
}

const BAR_WIDTH = 1365;
const BAR_HEIGHT = 28;
const BAR_END_SHARE = BAR_HEIGHT / BAR_WIDTH;
const BAR_SIDE_SHARE = 0.35;
const TILE_WIDTH = 288;
const TILE_HEIGHT = 420;
const TILE_EDGE = 32;
const DISC_FLAT_SHARE = 0.62;
const DISC_CLEAR_SHARE = 0.72;
const PLATE_RADIUS_SHARE = 0.4622;
const DISC_CENTRE = DIAL_MAX_SIZE / 2;
const DISC_RADIUS = DIAL_MAX_SIZE * PLATE_RADIUS_SHARE;
const NO_BEND = "rgb(128,128,0)";
const SCREEN = ' style="mix-blend-mode:screen"';

const svgUrl = (width: number, height: number, parts: string[]): string => {
  const open = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">`;
  return `data:image/svg+xml,${encodeURIComponent([open, ...parts, "</svg>"].join(""))}`;
};

const stop = (offset: number, color: string, opacity = 1): string =>
  `<stop offset="${offset}" stop-color="${color}" stop-opacity="${opacity}"/>`;

const fill = (id: string, extra = ""): string =>
  `<rect width="100%" height="100%" fill="url(#${id})"${extra}/>`;

const ramp = (id: string, vertical: boolean, stops: string[]): string =>
  `<linearGradient id="${id}"${vertical ? ' x2="0" y2="1"' : ""}>${stops.join("")}</linearGradient>`;

const radial = (id: string, stops: string[]): string => {
  const centred = `cx="${DISC_CENTRE}" cy="${DISC_CENTRE}" r="${DISC_RADIUS}"`;
  return `<radialGradient id="${id}" gradientUnits="userSpaceOnUse" ${centred}>${stops.join("")}</radialGradient>`;
};

const circle = (id: string): string =>
  `<circle cx="${DISC_CENTRE}" cy="${DISC_CENTRE}" r="${DISC_RADIUS}" fill="url(#${id})"/>`;

const bendRamp = (id: string, vertical: boolean, edge: number, high: string, rest: string) =>
  ramp(id, vertical, [stop(0, high), stop(edge, rest), stop(1 - edge, rest), stop(1, "black")]);

const rimRamp = (id: string, vertical: boolean, edge: number): string =>
  ramp(id, vertical, [
    stop(0, "white"),
    stop(edge, "white", 0),
    stop(1 - edge, "white", 0),
    stop(1, "white"),
  ]);

const discShape: LensShape = {
  width: DIAL_MAX_SIZE,
  height: DIAL_MAX_SIZE,
  bend: { red: 48, green: 40, blue: 32 },
  map: svgUrl(DIAL_MAX_SIZE, DIAL_MAX_SIZE, [
    ramp("x", false, [stop(0, "red"), stop(1, "black")]),
    ramp("y", true, [stop(0, "lime"), stop(1, "black")]),
    radial("c", [stop(DISC_FLAT_SHARE, NO_BEND), stop(1, NO_BEND, 0)]),
    fill("x"),
    fill("y", SCREEN),
    circle("c"),
  ]),
  rim: svgUrl(DIAL_MAX_SIZE, DIAL_MAX_SIZE, [
    radial("r", [stop(DISC_CLEAR_SHARE, "white", 0), stop(1, "white")]),
    fill("r"),
  ]),
};

interface SlabSpec {
  width: number;
  height: number;
  endShare: number;
  sideShare: number;
  bend: LensShape["bend"];
}

const slabShape = ({ width, height, endShare, sideShare, bend }: SlabSpec): LensShape => ({
  width,
  height,
  bend,
  map: svgUrl(width, height, [
    bendRamp("x", false, endShare, "red", "rgb(128,0,0)"),
    bendRamp("y", true, sideShare, "lime", "rgb(0,128,0)"),
    fill("x"),
    fill("y", SCREEN),
  ]),
  rim: svgUrl(width, height, [
    rimRamp("x", false, endShare),
    rimRamp("y", true, sideShare),
    fill("x"),
    fill("y"),
  ]),
});

const barShape = slabShape({
  width: BAR_WIDTH,
  height: BAR_HEIGHT,
  endShare: BAR_END_SHARE,
  sideShare: BAR_SIDE_SHARE,
  bend: { red: 15, green: 13, blue: 11 },
});

const tileShape = slabShape({
  width: TILE_WIDTH,
  height: TILE_HEIGHT,
  endShare: TILE_EDGE / TILE_WIDTH,
  sideShare: TILE_EDGE / TILE_HEIGHT,
  bend: { red: 30, green: 26, blue: 22 },
});

export const LENS_SHAPES: Record<LensShapeName, LensShape> = {
  disc: discShape,
  bar: barShape,
  tile: tileShape,
};
