import { DIAL_MAX_SIZE } from "@patryk/instrument/dialFootprint";

import { DISC_CENTRE, DISC_RADIUS } from "./discPlate";
import { svgUrl } from "./svgImage";

export interface LensBox {
  x: number;
  y: number;
  width: number;
  height: number;
  preserveAspectRatio: string;
}

export interface LensLayer {
  name: string;
  color: string;
  image: string;
}

export interface LensLight {
  lamps: LensLayer[];
  glint: LensLayer;
}

interface Arc {
  from: number;
  to: number;
  reach: number;
  width: number;
  blur: number;
  opacity: number;
}

const point = (degrees: number, reach: number): string => {
  const angle = (degrees * Math.PI) / 180;
  const radius = DISC_RADIUS * reach;
  const x = DISC_CENTRE + radius * Math.cos(angle);
  const y = DISC_CENTRE + radius * Math.sin(angle);
  return `${x.toFixed(1)} ${y.toFixed(1)}`;
};

const arc = ({ from, to, reach, width, blur, opacity }: Arc, index: number): string => {
  const radius = DISC_RADIUS * reach;
  const sweep = (to - from + 360) % 360;
  const path = `M ${point(from, reach)} A ${radius} ${radius} 0 ${sweep > 180 ? 1 : 0} 1 ${point(to, reach)}`;
  const region = `filterUnits="userSpaceOnUse" x="0" y="0" width="${DIAL_MAX_SIZE}" height="${DIAL_MAX_SIZE}"`;
  const soften = `<filter id="b${index}" ${region}><feGaussianBlur stdDeviation="${blur}"/></filter>`;
  const stroke = `fill="none" stroke="white" stroke-linecap="round" stroke-width="${width}" stroke-opacity="${opacity}"`;
  return `${soften}<path d="${path}" ${stroke} filter="url(#b${index})"/>`;
};

const arcs = (list: Arc[]): string => svgUrl(DIAL_MAX_SIZE, DIAL_MAX_SIZE, list.map(arc));

const lamp = (from: number, to: number): Arc[] => [
  { from, to, reach: 0.9, width: 18, blur: 10, opacity: 0.45 },
  { from: from + 8, to: to - 8, reach: 0.925, width: 4, blur: 1.2, opacity: 0.75 },
];

export const DISC_LIGHT: LensLight = {
  lamps: [
    { name: "cool", color: "var(--glass-lamp-cool)", image: arcs(lamp(262, 338)) },
    { name: "warm", color: "var(--glass-lamp-warm)", image: arcs(lamp(352, 74)) },
    { name: "deep", color: "var(--glass-lamp-deep)", image: arcs(lamp(108, 188)) },
  ],
  glint: {
    name: "glint",
    color: "var(--glass-glint)",
    image: arcs([
      { from: 0, to: 359, reach: 0.985, width: 2, blur: 0.6, opacity: 0.4 },
      { from: 188, to: 268, reach: 0.95, width: 9, blur: 4, opacity: 0.55 },
      { from: 204, to: 246, reach: 0.955, width: 3, blur: 0.7, opacity: 1 },
      { from: 28, to: 62, reach: 0.955, width: 2.5, blur: 1, opacity: 0.55 },
    ]),
  },
};
