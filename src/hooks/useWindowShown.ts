import { type WindowId } from "@/core";
import { useWindowsStore } from "@/store";

import { usePlayerStore } from "./usePlayerStore";

export function useWindowShown(id: WindowId): boolean {
  const active = useWindowsStore((s) => s.visible);
  const mode = usePlayerStore((s) => s.global.windows[id].mode);
  return active && mode === "open";
}
