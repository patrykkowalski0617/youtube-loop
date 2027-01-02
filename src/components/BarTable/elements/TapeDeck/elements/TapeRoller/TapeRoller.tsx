import { useRef } from "react";

import { placeOf, ROLLER_RADIUS, ROLLER_SPEED, ROLLERS, type Side } from "../../helpers";
import { useTurning } from "../../hooks";

const BOX = [-ROLLER_RADIUS, -ROLLER_RADIUS, 2 * ROLLER_RADIUS, 2 * ROLLER_RADIUS].join(" ");
const WHEEL = 7;
const HOLES = [0, 72, 144, 216, 288] as const;
const HOLE = { from: 4.4, radius: 1.3 };
const AXLE = 1.6;

interface TapeRollerProps {
  side: Side;
  stopping: boolean;
}

export function TapeRoller({ side, stopping }: TapeRollerProps) {
  const turning = useRef<SVGSVGElement>(null);
  useTurning(turning, stopping ? 0 : ROLLER_SPEED);
  return (
    <div className="ytloop-tape-roller" style={placeOf(ROLLERS[side])}>
      <svg ref={turning} viewBox={BOX}>
        <circle className="ytloop-tape-wheel-face" r={WHEEL} />
        {HOLES.map((angle) => (
          <circle
            key={angle}
            className="ytloop-tape-bore"
            cy={-HOLE.from}
            r={HOLE.radius}
            transform={`rotate(${angle})`}
          />
        ))}
        <circle className="ytloop-tape-bore" r={AXLE} />
      </svg>
    </div>
  );
}
