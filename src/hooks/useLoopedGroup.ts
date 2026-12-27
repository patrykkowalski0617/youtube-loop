import { type LoopedGroup, loopedGroup } from "@/core";
import { useFragmentSelection } from "@/store";

import { usePlayerStore } from "./usePlayerStore";

export function useLoopedGroup(): LoopedGroup {
  const fragments = usePlayerStore((s) => s.settings.fragments);
  const start = usePlayerStore((s) => s.settings.start);
  const end = usePlayerStore((s) => s.settings.end);
  const ends = useFragmentSelection((s) => s.group);
  return loopedGroup(fragments, ends, start, end);
}
