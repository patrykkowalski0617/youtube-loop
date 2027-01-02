import { toggledInstrument, type WindowId } from "../core";

import { persistGlobal, setWindowMode } from "./actions";
import { playerState, updateGlobal } from "./store";

export function toggleInstrument(id: WindowId): void {
  const { instruments, lastInstrument, windows } = playerState().global;
  const next = toggledInstrument(instruments, id);
  if (next === instruments) return;
  const kept = next.includes(lastInstrument) ? lastInstrument : (next[0] ?? lastInstrument);
  updateGlobal({ instruments: next, lastInstrument: kept });
  if (!next.includes(id) && windows[id].mode !== "closed") setWindowMode(id, "closed");
  persistGlobal();
}
