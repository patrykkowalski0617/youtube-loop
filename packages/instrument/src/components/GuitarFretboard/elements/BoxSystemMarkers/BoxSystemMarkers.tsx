import type { BoxPosition } from "#data";
import { usePersistentBoolean } from "#hooks";
import {
  useFretboardEvents,
  useFretboardRange,
} from "#components/GuitarFretboard/hooks";

import { numberOfFrets } from "../../constants";
import * as S from "./parts";

import { useFretRangeMarkerDrag } from "./hooks/useFretRangeMarkerDrag";

import { MarkerPlate } from "./elements/MarkerPlate";
import { RangeGrips } from "./elements/RangeGrips";

import { getBoxFretMarkers, getGrabZone, getPositionNav } from "./helpers";
import { boxSpacerMarker, disabledBoxNames } from "./constants";

interface BoxSystemMarkersProps {
  allBoxes: BoxPosition[];
  inRangeBoxes: BoxPosition[];
  pucks?: boolean;
  rangePlate?: boolean;
}

export function BoxSystemMarkers({
  allBoxes,
  inRangeBoxes,
  pucks = false,
  rangePlate = false,
}: BoxSystemMarkersProps) {
  const {
    shown: range,
    asked: intent,
    rangeLocked: lockRange,
    positions,
  } = useFretboardRange();
  const { onPositionPress } = useFretboardEvents();
  const { markers, animationKey, hasInRange } = getBoxFretMarkers(
    allBoxes,
    inRangeBoxes,
    numberOfFrets,
    range,
    intent,
  );
  const isDisabled = usePersistentBoolean(!hasInRange);
  const { trackRef, onPointerDown } = useFretRangeMarkerDrag();

  const { navActive, boxByStart } = getPositionNav(positions);
  const grabbable = !lockRange && !navActive;
  const plated = pucks && rangePlate && !navActive;

  const slots = markers.map(({ boxName, isInRange }, index) => {
    const sessionBox = navActive ? boxByStart.get(index) : undefined;
    const label = navActive
      ? (sessionBox ?? boxSpacerMarker)
      : isDisabled
        ? disabledBoxNames[index]
        : (boxName ?? boxSpacerMarker);
    const hidden = label.includes("#") && !(navActive && sessionBox);

    return {
      isInRange,
      sessionBox,
      label: hidden ? boxSpacerMarker : label,
    };
  });

  const puckSlots = slots.flatMap(({ label }, index) =>
    label === boxSpacerMarker ? [] : [index],
  );

  return (
    <S.BoxSystemMarkers
      data-fb-strip=""
      $pucks={pucks}
      $plated={plated}
      ref={lockRange ? undefined : trackRef}
      onPointerDown={lockRange ? undefined : onPointerDown}
    >
      {slots.map(({ isInRange, sessionBox, label }, index) => (
        <S.Marker
          key={`${animationKey}-${index}`}
          $isInRange={navActive ? false : isInRange}
          $puck={pucks}
          $blank={label === boxSpacerMarker}
          $animate={index >= intent.start && index < intent.end}
          $clickable={!!sessionBox}
          $isActiveBox={!!sessionBox && index === range.start}
          $grab={grabbable ? getGrabZone(index, range) : undefined}
          data-in-range={isInRange ? "true" : undefined}
          onClick={sessionBox ? () => onPositionPress(index) : undefined}
        >
          {pucks ? <S.Name>{label}</S.Name> : label}
        </S.Marker>
      ))}
      {pucks && (
        <MarkerPlate
          ends={plated ? [range.start, range.end - 1] : undefined}
          puckSlots={puckSlots.filter(
            (index) =>
              !plated || (index > range.start && index < range.end - 1),
          )}
          handles={
            plated && grabbable
              ? puckSlots.filter(
                  (index) => index >= range.start && index < range.end,
                )
              : undefined
          }
        />
      )}
      {grabbable && !plated && (
        <RangeGrips range={range} inset={pucks ? 4 : 8} />
      )}
    </S.BoxSystemMarkers>
  );
}
