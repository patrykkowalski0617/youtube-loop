interface PlateEnds {
  left: number;
  right: number;
  centre: number;
  halfHeight: number;
  inset: number;
}

export const getEndRimPaths = ({
  left,
  right,
  centre,
  halfHeight,
  inset,
}: PlateEnds): [string, string] => {
  const radius = halfHeight - inset;
  const top = centre - radius;
  const bottom = centre + radius;
  const rim = (x: number, sweep: 0 | 1) =>
    `M ${x} ${top} A ${radius} ${radius} 0 0 ${sweep} ${x} ${bottom}`;

  return [rim(left + halfHeight, 0), rim(right - halfHeight, 1)];
};
