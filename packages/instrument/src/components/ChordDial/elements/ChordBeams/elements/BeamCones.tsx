import { useHoveredChordSlot } from "#components/ChordDial/hooks";
import {
  BEAM_REACH,
  CONE_ORIGIN_RADIUS,
  CORE_BEAM_OPACITY,
  CORE_SPREAD_DEGREES,
  LIP_WIDTH,
  RING_INNER_RADIUS,
  RING_OUTER_RADIUS,
  WALL_LIP_OPACITY,
  WALL_LIT_OPACITY,
  WALL_WIDTH,
  WIDE_BEAM_OPACITY,
  WIDE_SPREAD_DEGREES,
} from "../constants";
import * as S from "../parts";

import { conePath, lampVars, toRadians, warmCore } from "../helpers";
import type { ChordLamp } from "../hooks";

interface BeamConesProps {
  lamps: ChordLamp[];
}

export function BeamCones({ lamps }: BeamConesProps) {
  const hoveredSlot = useHoveredChordSlot();

  return (
    <>
      <g mask="url(#dialShadows)" filter="url(#dialHaze)">
        {lamps.map(({ slot, angle, variation, delay }) => (
          <S.Lamp
            key={slot}
            style={lampVars(variation.intensity, delay)}
            data-hovered={slot === hoveredSlot ? "" : undefined}
          >
            <path
              d={conePath(
                angle,
                toRadians(WIDE_SPREAD_DEGREES * variation.spread),
                CONE_ORIGIN_RADIUS,
                BEAM_REACH,
              )}
              fill={`url(#dialBeam${slot})`}
              opacity={WIDE_BEAM_OPACITY}
              filter="url(#dialSoft)"
            />
            <path
              d={conePath(
                angle,
                toRadians(CORE_SPREAD_DEGREES * variation.spread),
                CONE_ORIGIN_RADIUS,
                BEAM_REACH,
              )}
              fill={`url(#dialBeam${slot})`}
              opacity={CORE_BEAM_OPACITY}
              filter="url(#dialCore)"
            />
          </S.Lamp>
        ))}
      </g>

      {lamps.map(({ slot, tint, variation, delay }) => (
        <S.Lamp
          key={slot}
          style={lampVars(variation.intensity, delay)}
          data-hovered={slot === hoveredSlot ? "" : undefined}
          mask={`url(#dialWedge${slot})`}
        >
          <circle
            r={RING_OUTER_RADIUS}
            fill="none"
            stroke={warmCore(tint)}
            strokeWidth={WALL_WIDTH}
            strokeOpacity={WALL_LIT_OPACITY}
          />
          <circle
            r={RING_INNER_RADIUS}
            fill="none"
            stroke={tint}
            strokeWidth={LIP_WIDTH}
            strokeOpacity={WALL_LIP_OPACITY}
          />
        </S.Lamp>
      ))}
    </>
  );
}
