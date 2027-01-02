import { type ReactNode } from "react";

import { type WindowId } from "@/core";

const DOOR_ANIMATION = /^ytloop-(door|neck)-/;

interface InstrumentDoorProps {
  instrument: WindowId;
  leaving: boolean;
  moving: boolean;
  onRest: () => void;
  children: ReactNode;
}

export function InstrumentDoor({
  instrument,
  leaving,
  moving,
  onRest,
  children,
}: InstrumentDoorProps) {
  return (
    <div
      className="ytloop-door"
      data-instrument={instrument}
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
