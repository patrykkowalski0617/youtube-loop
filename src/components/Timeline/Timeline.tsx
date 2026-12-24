import { useEffect } from "react";

import { useHostNode, usePlayerStore, useWatchPage } from "@/hooks";
import { keepSelectionWithin } from "@/store";
import { PLAYER_SELECTOR } from "@/youtube";

import { TimelineStrip } from "./elements/TimelineStrip";

import "./Timeline.css";

export function Timeline() {
  const watching = useWatchPage();
  const player = useHostNode(PLAYER_SELECTOR);
  const duration = usePlayerStore((s) => s.duration);
  const fragments = usePlayerStore((s) => s.settings.fragments);
  const shown = watching && player !== null && duration !== null && fragments.length > 0;
  useEffect(() => {
    keepSelectionWithin(shown ? fragments : []);
  }, [shown, fragments]);
  if (!shown) return null;
  return <TimelineStrip player={player} duration={duration} fragments={fragments} />;
}
