import { type ReactNode } from "react";

interface InstrumentDoorProps {
  leaving: boolean;
  moving: boolean;
  role?: string | undefined;
  onRest: () => void;
  children: ReactNode;
}

export function InstrumentDoor({ leaving, moving, role, onRest, children }: InstrumentDoorProps) {
  return (
    <div
      className="ytloop-door"
      data-leaving={leaving || undefined}
      data-moving={moving || undefined}
      data-role={role}
      onAnimationEnd={(event) => {
        if (event.target === event.currentTarget) onRest();
      }}
    >
      {children}
    </div>
  );
}
