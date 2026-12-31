import { useEffect } from "react";

import { useHostNode, usePlayerStore, useShownFragments, useWatchPage } from "@/hooks";
import { keepSelectionWithin } from "@/store";
import { PLAYER_SELECTOR } from "@/youtube";

import { TimelineStrip } from "./elements/TimelineStrip";

export function Timeline() {
  const watching = useWatchPage();
  const player = useHostNode(PLAYER_SELECTOR);
  const duration = usePlayerStore((s) => s.duration);
  const fragments = usePlayerStore((s) => s.settings.fragments);
  const all = useShownFragments();
  const pointCount = usePlayerStore((s) => s.settings.points.length);
  const hasGrid = usePlayerStore((s) => s.settings.grid !== null);
  const docked = usePlayerStore((s) => s.docked);
  const shown =
    watching &&
    player !== null &&
    duration !== null &&
    (all.length > 0 || pointCount > 0 || hasGrid);
  useEffect(() => {
    keepSelectionWithin(shown ? fragments : []);
  }, [shown, fragments]);
  if (!shown || !docked) return null;
  return <TimelineStrip player={player} duration={duration} fragments={fragments} shown={all} />;
}
