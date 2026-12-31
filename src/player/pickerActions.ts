import { INSTRUMENT_IDS } from "../core";
import { closePicker, openPicker, type PickerKind, pickerStore, raiseWindow } from "../store";

import { setWindowMode } from "./actions";
import { addPointAtCurrentTime } from "./pointActions";
import { playerState } from "./store";
import { activateExtension } from "./windowToggle";

function pickFor(kind: PickerKind, pointId: string): void {
  activateExtension();
  const { windows, lastInstrument } = playerState().global;
  if (!INSTRUMENT_IDS.some((id) => windows[id].mode === "open")) {
    setWindowMode(lastInstrument, "open");
  }
  openPicker(kind, pointId);
  raiseWindow(kind);
}

export function togglePickerFor(kind: PickerKind, pointId: string): void {
  const { open } = pickerStore.getState();
  if (open?.kind === kind && open.pointId === pointId) closePicker();
  else pickFor(kind, pointId);
}

export function addPointAndPick(): void {
  addPointAtCurrentTime();
  const { activePointId } = playerState();
  if (activePointId) pickFor("chord", activePointId);
}
