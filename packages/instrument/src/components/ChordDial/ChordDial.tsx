import { useMemo } from "react";

import { LanguageContext } from "#i18n";

import { ChordDialViewContext } from "./hooks";

import { DialFace } from "./elements/DialFace";

import { readDial } from "./helpers";
import type { ChordDialProps } from "./types";

export function ChordDial({
  musicKey,
  mode,
  chord = null,
  certain = true,
  language = "en",
  plateShape = "round",
  chipRole = "glow",
  onFaceGrab,
}: ChordDialProps) {
  const reading = useMemo(
    () => readDial(musicKey, mode, chord),
    [musicKey, mode, chord],
  );
  const view = useMemo(
    () => ({ ...reading, certain, plateShape, chipRole, onFaceGrab }),
    [reading, certain, plateShape, chipRole, onFaceGrab],
  );

  return (
    <LanguageContext.Provider value={language}>
      <ChordDialViewContext.Provider value={view}>
        <DialFace />
      </ChordDialViewContext.Provider>
    </LanguageContext.Provider>
  );
}
