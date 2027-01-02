import { useRef } from "react";

import {
  placeOf,
  REEL_BOX,
  REEL_RADIUS,
  REEL_SHAPE,
  REELS,
  type Side,
  SPINDLE_HOLE,
  THREAD_HOLE,
  turningSpeed,
} from "../../helpers";
import { useTurning } from "../../hooks";
import { Screw } from "../Screw";

const PLATE_EDGE = 27;
const RIM_EDGE = REEL_RADIUS - 4;
const SCREWS = [
  { x: 0, y: -20, turn: 15 },
  { x: 17.3, y: 10, turn: 70 },
  { x: -17.3, y: 10, turn: 40 },
] as const;
const SCREW_RADIUS = 2.8;
const TEETH = [0, 60, 120] as const;
const TOOTH = { x: -1.5, y: -6.5, width: 3, height: 13 };
const SPINDLE = 4;

interface TapeReelProps {
  side: Side;
  pack: number;
  stopping: boolean;
}

export function TapeReel({ side, pack, stopping }: TapeReelProps) {
  const turning = useRef<SVGSVGElement>(null);
  useTurning(turning, stopping ? 0 : turningSpeed(pack));
  return (
    <div className="ytloop-tape-reel" style={placeOf(REELS[side])}>
      <svg ref={turning} viewBox={REEL_BOX}>
        <path className="ytloop-tape-flange" fillRule="evenodd" d={REEL_SHAPE} />
        <circle className="ytloop-tape-turned" r={RIM_EDGE} />
        <circle className="ytloop-tape-turned" r={PLATE_EDGE} />
        {SCREWS.map((screw) => (
          <Screw key={screw.x} {...screw} radius={SCREW_RADIUS} />
        ))}
        <circle className="ytloop-tape-bore" {...THREAD_HOLE} />
        <circle className="ytloop-tape-bore" {...SPINDLE_HOLE} />
        {TEETH.map((angle) => (
          <rect
            key={angle}
            className="ytloop-tape-spindle"
            {...TOOTH}
            rx="1"
            transform={`rotate(${angle})`}
          />
        ))}
        <circle className="ytloop-tape-spindle" r={SPINDLE} />
      </svg>
    </div>
  );
}
