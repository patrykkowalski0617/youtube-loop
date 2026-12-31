import { type ReactNode } from "react";

interface InstrumentDoorProps {
  leaving: boolean;
  moving: boolean;
  onRest: () => void;
  children: ReactNode;
}

export function InstrumentDoor({ leaving, moving, onRest, children }: InstrumentDoorProps) {
  return (
    <div
      className="ytloop-door"
      data-leaving={leaving || undefined}
      data-moving={moving || undefined}
      onAnimationEnd={(event) => {
        if (event.target === event.currentTarget) onRest();
      }}
    >
      {children}
    </div>
  );
}
