import { useMemo, useState } from "react";

import { LanguageContext } from "#i18n";

import {
  ChordDialEventsContext,
  ChordDialStoreContext,
  ChordDialViewContext,
  useChordDialEventsValue,
} from "./hooks";

import { DialFace } from "./elements/DialFace";

import { createChordDialStore } from "./chordDialStore";
import type { ChordDialProps } from "./types";

export function ChordDial({
  musicKey,
  mode,
  showDiatonicModes = false,
  language = "en",
  plateShape = "round",
  chipRole = "glow",
  selectedChord = null,
  events,
}: ChordDialProps) {
  const [store] = useState(createChordDialStore);
  const eventsApi = useChordDialEventsValue(events);
  const faceGrabbable = events?.onFaceGrab !== undefined;
  const view = useMemo(
    () => ({
      musicKey,
      mode,
      showDiatonicModes,
      faceGrabbable,
      plateShape,
      chipRole,
      selectedChord,
    }),
    [
      musicKey,
      mode,
      showDiatonicModes,
      faceGrabbable,
      plateShape,
      chipRole,
      selectedChord,
    ],
  );

  return (
    <LanguageContext.Provider value={language}>
      <ChordDialStoreContext.Provider value={store}>
        <ChordDialViewContext.Provider value={view}>
          <ChordDialEventsContext.Provider value={eventsApi}>
            <DialFace />
          </ChordDialEventsContext.Provider>
        </ChordDialViewContext.Provider>
      </ChordDialStoreContext.Provider>
    </LanguageContext.Provider>
  );
}
