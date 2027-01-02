import { FACE_BOX, POSTS, SIDES, TAPE_HEIGHT } from "../../helpers";
import { Screw } from "../Screw";

const HEADS = [212, 231, 250] as const;
const HEAD = { width: 14, top: 150, shoulder: 5 };
const CAPSTAN = { cx: 280, cy: TAPE_HEIGHT - 3.5, r: 2.5 };
const PINCH = { cx: 280, cy: TAPE_HEIGHT + 9.5, r: 8.5 };
const PINCH_AXLE = 2.5;
const COVER =
  "M188 122H312Q315 122 315 125V144L303 157Q302 158 300 158H200Q198 158 197 157L185 144V125Q185 122 188 122Z";
const TRIM = "M190.500 126.500H309.500V142.500L299.500 153.500H200.500L190.500 142.500Z";
const SCREWS = [
  { x: 198, y: 134, turn: 35 },
  { x: 302, y: 134, turn: 75 },
] as const;
const SCREW_RADIUS = 3;
const ENGRAVED = ["M222 133H278", "M222 138H278", "M222 143H278"] as const;

const headOf = (x: number): string => {
  const [end, tip] = [x + HEAD.width, TAPE_HEIGHT];
  const shoulder = tip - HEAD.shoulder;
  return `M${x} ${HEAD.top}H${end}V${shoulder}Q${end - 1} ${tip} ${x + HEAD.width / 2} ${tip}Q${x + 1} ${tip} ${x} ${shoulder}Z`;
};

export function HeadBlock() {
  return (
    <svg viewBox={FACE_BOX}>
      {HEADS.map((x) => (
        <g key={x}>
          <path className="ytloop-tape-head" d={headOf(x)} />
          <path
            className="ytloop-tape-slot"
            d={`M${x + HEAD.width / 2} ${HEAD.top}V${TAPE_HEIGHT - 1}`}
          />
        </g>
      ))}
      {SIDES.map((side) => (
        <circle
          key={side}
          className="ytloop-tape-knob"
          cx={POSTS[side].x}
          cy={POSTS[side].y}
          r={POSTS[side].radius}
        />
      ))}
      <circle className="ytloop-tape-rubber" {...PINCH} />
      <circle className="ytloop-tape-knob" cx={PINCH.cx} cy={PINCH.cy} r={PINCH_AXLE} />
      <circle className="ytloop-tape-knob" {...CAPSTAN} />
      <path className="ytloop-tape-shadow" d={COVER} transform="translate(0 4)" />
      <path className="ytloop-tape-cover" d={COVER} />
      <path className="ytloop-tape-trim" d={TRIM} />
      {ENGRAVED.map((line) => (
        <path key={line} className="ytloop-tape-engraved" d={line} />
      ))}
      {SCREWS.map((screw) => (
        <Screw key={screw.x} {...screw} radius={SCREW_RADIUS} />
      ))}
    </svg>
  );
}
