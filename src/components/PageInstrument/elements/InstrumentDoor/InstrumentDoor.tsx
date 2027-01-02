import { type ReactNode } from "react";

import { type WindowId } from "@/core";
import { type Place } from "../../helpers";
import { useSwapDrag } from "../../hooks";

const DOOR_ANIMATION = /^ytloop-(door|neck)-/;

interface InstrumentDoorProps {
  instrument: WindowId;
  place: Place;
  swappable: boolean;
  onSwap: () => void;
  leaving: boolean;
  moving: boolean;
  onRest: () => void;
  children: ReactNode;
}

export function InstrumentDoor({
  instrument,
  place,
  swappable,
  onSwap,
  leaving,
  moving,
  onRest,
  children,
}: InstrumentDoorProps) {
  const startDrag = useSwapDrag(place, swappable, onSwap);
  return (
    <div
      className="ytloop-door"
      data-instrument={instrument}
      data-place={place}
      data-swappable={swappable || undefined}
      onPointerDown={startDrag}
      data-leaving={leaving || undefined}
      data-moving={moving || undefined}
      onAnimationEnd={(event) => {
        if (DOOR_ANIMATION.test(event.animationName)) onRest();
      }}
    >
      {children}
    </div>
  );
}
