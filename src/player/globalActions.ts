import { clampLatency, DEFAULT_TAIL_SECONDS, type FretRange, type PerformanceMode } from "../core";
import { detectLanguage, isLanguage, type Language, setLanguage } from "../i18n";
import { loadGlobalSettings, loadTags } from "../storage";

import { followPoints } from "./pointTracking";
import { videoTime } from "./runtime";
import { persistGlobal } from "./saving";
import { playerState, setPlayerState, updateGlobal } from "./store";

export function setTail(value: number): void {
  updateGlobal({ tail: Number.isFinite(value) && value >= 0 ? value : DEFAULT_TAIL_SECONDS });
  persistGlobal();
}

export function setFragmentListOpen(fragmentListOpen: boolean): void {
  updateGlobal({ fragmentListOpen });
}

export function setShowIntervals(showIntervals: boolean): void {
  updateGlobal({ showIntervals });
  persistGlobal();
}

export function setChordLatency(ms: number): void {
  if (!Number.isFinite(ms)) return;
  updateGlobal({ chordLatency: clampLatency(ms) });
  persistGlobal();
  followPoints(videoTime());
}

export function setPerformanceMode(performance: PerformanceMode): void {
  updateGlobal({ performance });
  persistGlobal();
}

export function setSharedRange(sharedRange: boolean): void {
  updateGlobal({ sharedRange });
  persistGlobal();
}

export function setVideoOff(videoOff: boolean): void {
  updateGlobal({ videoOff });
  persistGlobal();
}

export function setTargetsAhead(targetsAhead: boolean): void {
  updateGlobal({ targetsAhead });
  persistGlobal();
}

export function setNeckRange(neckRange: FretRange): void {
  updateGlobal({ neckRange });
  persistGlobal();
}

export function setAppLanguage(lang: Language): void {
  updateGlobal({ lang });
  persistGlobal();
  setLanguage(lang);
}

function applyStoredLanguage(): void {
  const stored = playerState().global.lang;
  setLanguage(isLanguage(stored) ? stored : detectLanguage(navigator.languages));
}

export async function loadGlobal(): Promise<void> {
  const [global, tags] = await Promise.all([loadGlobalSettings(), loadTags()]);
  setPlayerState({ global, tags });
  applyStoredLanguage();
}
