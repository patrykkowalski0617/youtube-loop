import { onSaveOutcome, saveGlobalSettings, saveInBackground, saveVideoSettings } from "../storage";

import { playerState, setPlayerState } from "./store";

export function persistSettings(): void {
  const { videoId, settings } = playerState();
  if (videoId) saveInBackground(saveVideoSettings(videoId, settings));
}

export function persistGlobal(): void {
  saveInBackground(saveGlobalSettings(playerState().global));
}

export function watchSaves(): void {
  onSaveOutcome((saved) => {
    if (playerState().saveFailed === saved) setPlayerState({ saveFailed: !saved });
  });
}
