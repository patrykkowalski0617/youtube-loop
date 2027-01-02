interface LobedShape {
  lobeAngles: readonly number[];
  plateRadius: number;
  orbitRadius: number;
  lobeRadius: number;
  softness: number;
  samples: number;
}

type Point = readonly [number, number];

const HALVINGS = 20;

const softMin = (a: number, b: number, softness: number) =>
  Math.min(a, b) -
  Math.max(softness - Math.abs(a - b), 0) ** 2 / (4 * softness);

export const getLobedOutline = ({
  lobeAngles,
  plateRadius,
  orbitRadius,
  lobeRadius,
  softness,
  samples,
}: LobedShape): Point[] => {
  const centres = lobeAngles.map((degrees): Point => {
    const angle = (degrees * Math.PI) / 180;
    return [orbitRadius * Math.sin(angle), -orbitRadius * Math.cos(angle)];
  });

  const distanceFromEdge = (x: number, y: number) =>
    centres.reduce(
      (nearest, [centreX, centreY]) =>
        softMin(
          nearest,
          Math.hypot(x - centreX, y - centreY) - lobeRadius,
          softness,
        ),
      Math.hypot(x, y) - plateRadius,
    );

  return Array.from({ length: samples }, (_, index) => {
    const angle = (index / samples) * 2 * Math.PI;
    const alongX = Math.sin(angle);
    const alongY = -Math.cos(angle);
    let inside = plateRadius - softness;
    let outside = orbitRadius + lobeRadius + softness;

    for (let step = 0; step < HALVINGS; step += 1) {
      const radius = (inside + outside) / 2;
      if (distanceFromEdge(alongX * radius, alongY * radius) < 0) {
        inside = radius;
      } else {
        outside = radius;
      }
    }

    return [50 + alongX * inside * 100, 50 + alongY * inside * 100];
  });
};
