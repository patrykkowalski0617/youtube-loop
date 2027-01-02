import { type DOCKED_IDS } from "@/core";

import { BARS_SVG, DIAL_SVG, FRAGMENTS_SVG, FRETBOARD_SVG, PIANO_SVG, TEMPO_SVG } from "./icons";

export const WINDOW_ICONS: Record<(typeof DOCKED_IDS)[number], { __html: string }> = {
  fragments: { __html: FRAGMENTS_SVG },
  fretboard: { __html: FRETBOARD_SVG },
  piano: { __html: PIANO_SVG },
  chord: { __html: DIAL_SVG },
  tempo: { __html: TEMPO_SVG },
  bars: { __html: BARS_SVG },
};
