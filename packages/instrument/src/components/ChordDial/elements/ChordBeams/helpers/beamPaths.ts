export interface Point {
  x: number;
  y: number;
}

const TOP_OFFSET_DEGREES = -90;

export const toRadians = (degrees: number) => (degrees * Math.PI) / 180;

export const slotAngle = (slotDegrees: number) =>
  toRadians(TOP_OFFSET_DEGREES + slotDegrees);

export const polar = (radius: number, angle: number): Point => ({
  x: Number((radius * Math.cos(angle)).toFixed(2)),
  y: Number((radius * Math.sin(angle)).toFixed(2)),
});

export const conePath = (
  angle: number,
  halfSpread: number,
  from: number,
  to: number,
): string => {
  const near = polar(from, angle - halfSpread * 0.4);
  const farStart = polar(to, angle - halfSpread);
  const farEnd = polar(to, angle + halfSpread);
  const nearEnd = polar(from, angle + halfSpread * 0.4);

  return [
    `M${near.x} ${near.y}`,
    `L${farStart.x} ${farStart.y}`,
    `A${to} ${to} 0 0 1 ${farEnd.x} ${farEnd.y}`,
    `L${nearEnd.x} ${nearEnd.y}`,
    "Z",
  ].join("");
};

export const shadowPoints = (
  angle: number,
  blockerRadius: number,
  blockerSize: number,
  reach: number,
): string => {
  const halfAngle = Math.asin(Math.min(1, blockerSize / blockerRadius));
  const touch = Math.sqrt(
    Math.max(0, blockerRadius * blockerRadius - blockerSize * blockerSize),
  );

  return [
    polar(touch, angle - halfAngle),
    polar(reach, angle - halfAngle),
    polar(reach, angle + halfAngle),
    polar(touch, angle + halfAngle),
  ]
    .map((point) => `${point.x},${point.y}`)
    .join(" ");
};
