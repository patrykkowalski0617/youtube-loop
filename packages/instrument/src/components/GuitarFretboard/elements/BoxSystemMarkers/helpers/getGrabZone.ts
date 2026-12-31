export type GrabZone = "start" | "move" | "end";

export const getGrabZone = (
  index: number,
  range: { start: number; end: number },
): GrabZone | undefined => {
  if (index < range.start || index >= range.end) return undefined;
  if (index === range.start) return "start";
  return index === range.end - 1 ? "end" : "move";
};
