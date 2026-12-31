import { color } from "#components/ui";

import {
  BEAM_BOUNDS,
  BEAM_REACH,
  BEAM_STOPS,
  CHIP_RADIUS,
  CHIP_SIZE,
  CORE_BLUR,
  HAZE,
  SHADOW_BOUNDS,
  SHADOW_REACH,
  SOFT_BLUR,
  SOURCE_RADIUS,
  WEDGE_FADE,
  WEDGE_SPREAD_DEGREES,
} from "../constants";
import { conePath, shadowPoints, stopColour, toRadians } from "../helpers";
import type { ChordLamp } from "../hooks";

interface BeamDefsProps {
  lamps: ChordLamp[];
}

const BLURS = [
  { id: "dialSoft", deviation: SOFT_BLUR },
  { id: "dialCore", deviation: CORE_BLUR },
  { id: "dialWedgeFade", deviation: WEDGE_FADE },
];

export function BeamDefs({ lamps }: BeamDefsProps) {
  return (
    <defs>
      {lamps.map(({ slot, tint }) => (
        <radialGradient
          key={slot}
          id={`dialBeam${slot}`}
          gradientUnits="userSpaceOnUse"
          cx="0"
          cy="0"
          r={BEAM_REACH}
        >
          {BEAM_STOPS.map((stop) => (
            <stop
              key={stop.offset}
              offset={stop.offset}
              stopColor={stopColour(stop, tint)}
              stopOpacity={stop.opacity}
            />
          ))}
        </radialGradient>
      ))}

      {BLURS.map(({ id, deviation }) => (
        <filter key={id} id={id} filterUnits="userSpaceOnUse" {...BEAM_BOUNDS}>
          <feGaussianBlur stdDeviation={deviation} />
        </filter>
      ))}

      <filter
        id="dialHaze"
        filterUnits="userSpaceOnUse"
        {...BEAM_BOUNDS}
        colorInterpolationFilters="sRGB"
      >
        <feTurbulence
          type="fractalNoise"
          baseFrequency={HAZE.baseFrequency}
          numOctaves={HAZE.octaves}
          seed={HAZE.seed}
          result="noise"
        />
        <feColorMatrix
          in="noise"
          type="matrix"
          values={HAZE.density}
          result="density"
        />
        <feComposite
          in="SourceGraphic"
          in2="density"
          operator="arithmetic"
          k1={HAZE.carry}
          k2={HAZE.scatter}
        />
      </filter>

      {lamps.map(({ slot, angle }) => (
        <mask
          key={slot}
          id={`dialWedge${slot}`}
          maskUnits="userSpaceOnUse"
          {...BEAM_BOUNDS}
        >
          <path
            d={conePath(
              angle,
              toRadians(WEDGE_SPREAD_DEGREES),
              SOURCE_RADIUS,
              BEAM_REACH,
            )}
            fill={color.fg}
            filter="url(#dialWedgeFade)"
          />
        </mask>
      ))}

      <mask id="dialShadows" maskUnits="userSpaceOnUse" {...SHADOW_BOUNDS}>
        <rect {...SHADOW_BOUNDS} fill={color.fg} />
        <g filter="url(#dialCore)">
          {lamps.map(({ slot, angle }) => (
            <polygon
              key={slot}
              points={shadowPoints(angle, CHIP_RADIUS, CHIP_SIZE, SHADOW_REACH)}
              fill={color.void}
            />
          ))}
        </g>
      </mask>
    </defs>
  );
}
