import { type Fragment, withDraftFragment } from "@/core";

import { usePlayerStore } from "./usePlayerStore";

export function useShownFragments(): Fragment[] {
  const fragments = usePlayerStore((s) => s.settings.fragments);
  const start = usePlayerStore((s) => s.settings.start);
  const end = usePlayerStore((s) => s.settings.end);
  return withDraftFragment(fragments, start, end);
}
