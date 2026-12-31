import { useCallback, useState } from "react";

import { canAnimate } from "@/components/ui";
import { type WindowId } from "@/core";

export interface InstrumentDoors {
  front: WindowId | null;
  back: WindowId | null;
  moving: boolean;
}

export function useInstrumentDoors(shown: WindowId | null) {
  const [doors, setDoors] = useState<InstrumentDoors>({ front: shown, back: null, moving: false });
  if (doors.front !== shown) {
    const animated = canAnimate();
    setDoors({ front: shown, back: animated ? doors.front : null, moving: animated });
  }
  const rest = useCallback((id: WindowId) => {
    setDoors((now) => (now.front === id ? { ...now, moving: false } : { ...now, back: null }));
  }, []);
  return { ...doors, rest };
}
