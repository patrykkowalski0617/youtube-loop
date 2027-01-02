import { INSTRUMENT_IDS, lowered, toggledView, type WindowId } from "../core";

import { persistGlobal, setWindowMode } from "./actions";
import { playerState, updateGlobal } from "./store";

/** @internal */
export function shownInView(): WindowId[] {
  const { view, windows } = playerState().global;
  return view.filter((id) => windows[id].mode === "open");
}

export function openBelow(id: WindowId): void {
  if (!INSTRUMENT_IDS.includes(id)) return;
  updateGlobal({ instrumentOrder: lowered(playerState().global.instrumentOrder, id) });
}

export function swapInstruments(): void {
  updateGlobal({ instrumentOrder: [...playerState().global.instrumentOrder].reverse() });
  persistGlobal();
}

export function toggleViewItem(id: WindowId): void {
  const change = toggledView(playerState().global.view, shownInView(), id);
  updateGlobal({ view: change.view });
  if (change.open) {
    openBelow(change.open);
    setWindowMode(change.open, "open");
  }
  if (change.close) setWindowMode(change.close, "closed");
  persistGlobal();
}
