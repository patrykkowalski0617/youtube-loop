import { useState } from "react";

export const useHeldWhile = <T>(live: T, holding: boolean): T => {
  const [held, setHeld] = useState<{ value: T } | null>(null);

  if (holding && held === null) setHeld({ value: live });
  if (!holding && held !== null) setHeld(null);

  return holding && held ? held.value : live;
};
