import { useId } from "react";

import { FACE, FACE_BOX } from "../../helpers";

import { bentTubes, TUBE_HEIGHT } from "./helpers";

const TOP = 14;
const RAILS = [4, 12] as const;

export function NeonSign({ text }: { text: string }) {
  const id = useId();
  const { tubes, width } = bentTubes(text);
  const word = `#${id}`;
  return (
    <svg viewBox={FACE_BOX}>
      <defs>
        <g id={id}>
          {tubes.map(({ x, bend }) => (
            <path key={x} d={bend} transform={`translate(${x} 0)`} />
          ))}
        </g>
      </defs>
      <g className="ytloop-tape-neon" transform={`translate(${(FACE.width - width) / 2} ${TOP})`}>
        {RAILS.map((y) => (
          <path key={y} className="ytloop-tape-rail" d={`M0 ${y}H${width}`} />
        ))}
        <use className="ytloop-tape-tube-shadow" href={word} y={2} />
        <use className="ytloop-tape-tube" href={word} />
        <g className="ytloop-tape-lit">
          <ellipse
            className="ytloop-tape-halo"
            cx={width / 2}
            cy={TUBE_HEIGHT / 2}
            rx={width / 2}
            ry={TUBE_HEIGHT / 2}
          />
          <use className="ytloop-tape-haze" href={word} />
          <use className="ytloop-tape-gas" href={word} />
          <use className="ytloop-tape-core" href={word} />
        </g>
      </g>
    </svg>
  );
}
