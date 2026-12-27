import { type Fragment, withDraftFragment } from "@/core";

import { useLoopedGroup } from "./useLoopedGroup";
import { usePlayerStore } from "./usePlayerStore";

export function useShownFragments(): Fragment[] {
  const fragments = usePlayerStore((s) => s.settings.fragments);
  const start = usePlayerStore((s) => s.settings.start);
  const end = usePlayerStore((s) => s.settings.end);
  const grouped = useLoopedGroup().ids.length > 0;
  return grouped ? fragments : withDraftFragment(fragments, start, end);
}
