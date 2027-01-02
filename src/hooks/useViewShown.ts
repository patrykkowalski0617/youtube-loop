import { type WindowId } from "@/core";

import { usePlayerStore } from "./usePlayerStore";

export function useViewShown(): WindowId[] {
  const view = usePlayerStore((s) => s.global.view);
  const windows = usePlayerStore((s) => s.global.windows);
  return view.filter((id) => windows[id].mode === "open");
}
