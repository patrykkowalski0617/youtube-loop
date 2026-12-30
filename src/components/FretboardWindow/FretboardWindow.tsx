import { useHostNode, usePlayerStore, useWatchPage } from "@/hooks";
import { PLAYER_SELECTOR } from "@/youtube";

import { FretboardFrame } from "./elements/FretboardFrame";

export function FretboardWindow() {
  const watching = useWatchPage();
  const player = useHostNode(PLAYER_SELECTOR);
  const docked = usePlayerStore((s) => s.docked);
  const shown = usePlayerStore((s) => s.global.fretboardShown);
  if (!watching || !player || !docked || !shown) return null;
  return <FretboardFrame />;
}
