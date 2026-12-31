import { useHoveredChordSlot } from "#components/ChordDial/hooks";
import * as S from "../parts";

import {
  CHIP_RADIUS,
  CHIP_SIZE,
  DOME_LIGHT_SPREAD,
  RIM_STOPS,
  VIEW_BOX,
} from "../constants";

import { lampVars, polar, stopColour } from "../helpers";
import type { ChordLamp } from "../hooks";

interface ChipRimsProps {
  lamps: ChordLamp[];
}

export function ChipRims({ lamps }: ChipRimsProps) {
  const hoveredSlot = useHoveredChordSlot();

  return (
    <S.RimLayer viewBox={VIEW_BOX} aria-hidden="true">
      <defs>
        {lamps.map(({ slot, tint, angle }) => {
          const litFrom = polar(CHIP_RADIUS - CHIP_SIZE, angle);

          return (
            <radialGradient
              key={slot}
              id={`dialRim${slot}`}
              gradientUnits="userSpaceOnUse"
              cx={litFrom.x}
              cy={litFrom.y}
              r={CHIP_SIZE * DOME_LIGHT_SPREAD}
            >
              {RIM_STOPS.map((stop) => (
                <stop
                  key={stop.offset}
                  offset={stop.offset}
                  stopColor={stopColour(stop, tint)}
                  stopOpacity={stop.opacity}
                />
              ))}
            </radialGradient>
          );
        })}
      </defs>

      {lamps.map(({ slot, angle, variation, delay }) => {
        const chip = polar(CHIP_RADIUS, angle);

        return (
          <S.Lamp
            key={slot}
            style={lampVars(variation.intensity, delay)}
            data-hovered={slot === hoveredSlot ? "" : undefined}
          >
            <circle
              cx={chip.x}
              cy={chip.y}
              r={CHIP_SIZE}
              fill={`url(#dialRim${slot})`}
            />
          </S.Lamp>
        );
      })}
    </S.RimLayer>
  );
}
