import { FACE, FACE_BOX, ROLLERS, SIDES } from "../../helpers";
import { Screw } from "../Screw";

import { Paints } from "./elements/Paints";

const SCREW = { radius: 4, inset: 11 };
const SCREWS = [
  { x: SCREW.inset, y: SCREW.inset, turn: 20 },
  { x: FACE.width - SCREW.inset, y: SCREW.inset, turn: 65 },
  { x: SCREW.inset, y: FACE.height - SCREW.inset, turn: 50 },
  { x: FACE.width - SCREW.inset, y: FACE.height - SCREW.inset, turn: 8 },
] as const;
const PLATE = { x: 158, y: 120, width: 184, height: 74 };
const WELL = { x: 192, y: 140, width: 116, height: 51 };
const TRACK = { width: 7, height: 42, above: 33 };

export function DeckPanel() {
  return (
    <svg viewBox={FACE_BOX}>
      <Paints />
      {SCREWS.map((screw) => (
        <Screw key={`${screw.x} ${screw.y}`} {...screw} radius={SCREW.radius} />
      ))}
      <rect className="ytloop-tape-plate" {...PLATE} rx="3" />
      <rect className="ytloop-tape-well" {...WELL} rx="3" />
      {SIDES.map((side) => (
        <rect
          key={side}
          className="ytloop-tape-well"
          x={ROLLERS[side].x - TRACK.width / 2}
          y={ROLLERS[side].y - TRACK.above}
          width={TRACK.width}
          height={TRACK.height}
          rx={TRACK.width / 2}
        />
      ))}
    </svg>
  );
}
