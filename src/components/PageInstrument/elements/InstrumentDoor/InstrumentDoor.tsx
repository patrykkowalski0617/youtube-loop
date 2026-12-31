import { type ReactNode } from "react";

import { type WindowId } from "@/core";

const DOOR_ANIMATION = /^ytloop-(door|neck)-/;

interface InstrumentDoorProps {
  instrument: WindowId;
  leaving: boolean;
  moving: boolean;
  role?: string | undefined;
  measure?: ((element: HTMLElement | null) => void) | undefined;
  onRest: () => void;
  children: ReactNode;
}

export function InstrumentDoor({
  instrument,
  leaving,
  moving,
  role,
  measure,
  onRest,
  children,
}: InstrumentDoorProps) {
  return (
    <div
      ref={measure}
      className="ytloop-door"
      data-instrument={instrument}
      data-leaving={leaving || undefined}
      data-moving={moving || undefined}
      data-role={role}
      onAnimationEnd={(event) => {
        if (DOOR_ANIMATION.test(event.animationName)) onRest();
      }}
    >
      {children}
    </div>
  );
}
