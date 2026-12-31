import { useCallback, useEffect, useMemo, useRef } from "react";

import { chordPickFor } from "../helpers";
import { useChordDialApi } from "./useChordDial";
import { useChordDialEvents } from "./useChordDialEvents";
import { useChordDialView } from "./useChordDialView";

export function useChordPreview() {
  const dial = useChordDialApi();
  const { mode } = useChordDialView();
  const { onChordPreview } = useChordDialEvents();
  const previewing = useRef(false);

  const preview = useCallback(
    (slot: number, isBorrowed: boolean) => {
      previewing.current = true;
      const { innerRingShift } = dial.getState();
      onChordPreview(chordPickFor(slot, isBorrowed, innerRingShift, mode));
    },
    [dial, mode, onChordPreview],
  );

  const clearPreview = useCallback(() => {
    if (!previewing.current) return;
    previewing.current = false;
    onChordPreview(null);
  }, [onChordPreview]);

  useEffect(() => clearPreview, [clearPreview]);

  return useMemo(() => ({ preview, clearPreview }), [preview, clearPreview]);
}
