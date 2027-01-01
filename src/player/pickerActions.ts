import { INSTRUMENT_IDS } from "../core";
import { closePicker, openPicker, pickerStore, raiseWindow } from "../store";

import { setWindowMode } from "./actions";
import { addPointAtCurrentTime } from "./pointActions";
import { playerState } from "./store";
import { activateExtension } from "./windowToggle";

function showInstrument(): void {
  activateExtension();
  const { windows, lastInstrument } = playerState().global;
  if (!INSTRUMENT_IDS.some((id) => windows[id].mode === "open")) {
    setWindowMode(lastInstrument, "open");
  }
}

export function toggleShapePicker(pointId: string): void {
  if (pickerStore.getState().openPointId === pointId) {
    closePicker();
    return;
  }
  showInstrument();
  openPicker(pointId);
  raiseWindow("shape");
}

export function addPointAndShow(): void {
  addPointAtCurrentTime();
  showInstrument();
}
