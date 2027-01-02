export type Place = "top" | "bottom";

const START_PX = 12;
const SWAP_PX = 48;

export const startsDrag = (dx: number, dy: number): boolean =>
  Math.abs(dy) > START_PX && Math.abs(dy) > Math.abs(dx);

export const swapsPlaces = (place: Place, dy: number): boolean =>
  (place === "top" ? dy : -dy) > SWAP_PX;
