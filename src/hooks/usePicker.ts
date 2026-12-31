import { useState } from "react";

import { type PickerKind, usePickerStore } from "@/store";

import { usePlayerStore } from "./usePlayerStore";

export function usePicker(kind: PickerKind) {
  const open = usePickerStore((s) => s.open);
  const points = usePlayerStore((s) => s.settings.points);
  const found = open?.kind === kind ? points.findIndex((p) => p.id === open.pointId) : -1;
  const current = points[found] ?? null;
  const [held, setHeld] = useState(current);
  if (current && current !== held) setHeld(current);
  const point = current ?? held;
  const index = points.findIndex((p) => p.id === point?.id);
  return { shown: current !== null, point, points, index };
}
