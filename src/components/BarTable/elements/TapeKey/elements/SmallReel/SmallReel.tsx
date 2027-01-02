import { useRef } from "react";

import {
  PIERCED_REEL_SHAPE,
  REEL_BOX,
  turningSpeed,
} from "@/components/BarTable/elements/TapeDeck/helpers";
import { useTurning } from "@/components/BarTable/elements/TapeDeck/hooks";

export function SmallReel({ pack }: { pack: number }) {
  const turning = useRef<SVGSVGElement>(null);
  useTurning(turning, turningSpeed(pack));
  return (
    <svg ref={turning} viewBox={REEL_BOX}>
      <circle className="ytloop-tape-key-wound" r={pack} />
      <path className="ytloop-tape-key-reel" fillRule="evenodd" d={PIERCED_REEL_SHAPE} />
    </svg>
  );
}
