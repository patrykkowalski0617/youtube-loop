import { onSaveOutcome } from "../storage";

import { playerState, setPlayerState } from "./store";

export function watchSaves(): void {
  onSaveOutcome((saved) => {
    if (playerState().saveFailed === saved) setPlayerState({ saveFailed: !saved });
  });
}
