import { useState } from "react";

import { usePickerStore } from "@/store";

import { usePlayerStore } from "./usePlayerStore";

export function usePicker() {
  const openPointId = usePickerStore((s) => s.openPointId);
  const points = usePlayerStore((s) => s.settings.points);
  const current = points.find((p) => p.id === openPointId) ?? null;
  const [held, setHeld] = useState(current);
  if (current && current !== held) setHeld(current);
  const point = current ?? held;
  return { shown: current !== null, point };
}
