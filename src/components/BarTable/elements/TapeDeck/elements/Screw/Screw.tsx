const SLOT = 0.6;

interface ScrewProps {
  x: number;
  y: number;
  radius: number;
  turn: number;
}

export function Screw({ x, y, radius, turn }: ScrewProps) {
  const reach = radius * SLOT;
  return (
    <g transform={`translate(${x} ${y}) rotate(${turn})`}>
      <circle className="ytloop-tape-screw" r={radius} />
      <path className="ytloop-tape-slot" d={`M${-reach} 0H${reach}M0 ${-reach}V${reach}`} />
    </g>
  );
}
