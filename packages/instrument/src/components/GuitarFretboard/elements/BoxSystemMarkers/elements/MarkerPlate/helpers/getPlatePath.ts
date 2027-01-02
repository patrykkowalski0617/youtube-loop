interface PlateShape {
  puckSlots: readonly number[];
  ends?: readonly [number, number] | undefined;
  left: number;
  right: number;
  from?: number;
  to?: number;
  cell: number;
  centre: number;
  halfHeight: number;
  radius: number;
  fillet: number;
}

const round = (value: number) => Math.round(value * 100) / 100;

export const getPlatePath = ({
  puckSlots,
  ends,
  left,
  right,
  from = left,
  to = right,
  cell,
  centre,
  halfHeight,
  radius,
  fillet,
}: PlateShape): string => {
  const reach = Math.sqrt(
    (radius + fillet) ** 2 - (halfHeight + fillet) ** 2,
  );
  const share = radius / (radius + fillet);
  const rise = (halfHeight + fillet) * share;
  const top = centre - halfHeight;
  const bottom = centre + halfHeight;
  const centreOf = (slot: number) => left + cell * (slot + 0.5);
  const centres = puckSlots.map(centreOf);

  const bulge = (x: number, side: 1 | -1) => {
    const edge = side === 1 ? top : bottom;
    const crest = round(centre - side * rise);

    return [
      `L ${round(x - side * reach)} ${edge}`,
      `A ${fillet} ${fillet} 0 0 0 ${round(x - side * reach * share)} ${crest}`,
      `A ${radius} ${radius} 0 0 1 ${round(x + side * reach * share)} ${crest}`,
      `A ${fillet} ${fillet} 0 0 0 ${round(x + side * reach)} ${edge}`,
    ].join(" ");
  };

  if (ends) {
    const first = centreOf(ends[0]);
    const last = centreOf(ends[1]);
    const upper = round(centre - rise);
    const lower = round(centre + rise);
    const out = radius * (reach / (radius + fillet));

    return [
      `M ${round(first - radius)} ${centre}`,
      `A ${radius} ${radius} 0 0 1 ${round(first + out)} ${upper}`,
      `A ${fillet} ${fillet} 0 0 0 ${round(first + reach)} ${top}`,
      ...centres.map((x) => bulge(x, 1)),
      `L ${round(last - reach)} ${top}`,
      `A ${fillet} ${fillet} 0 0 0 ${round(last - out)} ${upper}`,
      `A ${radius} ${radius} 0 0 1 ${round(last + radius)} ${centre}`,
      `A ${radius} ${radius} 0 0 1 ${round(last - out)} ${lower}`,
      `A ${fillet} ${fillet} 0 0 0 ${round(last - reach)} ${bottom}`,
      ...[...centres].reverse().map((x) => bulge(x, -1)),
      `L ${round(first + reach)} ${bottom}`,
      `A ${fillet} ${fillet} 0 0 0 ${round(first + out)} ${lower}`,
      `A ${radius} ${radius} 0 0 1 ${round(first - radius)} ${centre}`,
      "Z",
    ].join(" ");
  }

  return [
    `M ${from + halfHeight} ${top}`,
    ...centres.map((x) => bulge(x, 1)),
    `L ${to - halfHeight} ${top}`,
    `A ${halfHeight} ${halfHeight} 0 0 1 ${to - halfHeight} ${bottom}`,
    ...[...centres].reverse().map((x) => bulge(x, -1)),
    `L ${from + halfHeight} ${bottom}`,
    `A ${halfHeight} ${halfHeight} 0 0 1 ${from + halfHeight} ${top}`,
    "Z",
  ].join(" ");
};
