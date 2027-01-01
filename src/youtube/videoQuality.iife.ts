import { PERFORMANCE_ATTRIBUTE } from "./performance";

const PLAYER_ID = "movie_player";
const SOUND_ONLY = "audio";
const LOWEST = "tiny";
const AUTOMATIC = "auto";
const PREFERENCE_KEY = "yt-player-quality";

interface QualityPlayer extends HTMLElement {
  setPlaybackQualityRange?: (min: string, max: string) => void;
  getPlaybackQuality?: () => string;
}

let lowered: { preference: string | null; quality: string } | null = null;

function restorePreference(preference: string | null): void {
  if (preference === null) localStorage.removeItem(PREFERENCE_KEY);
  else localStorage.setItem(PREFERENCE_KEY, preference);
}

function applyQuality(): void {
  const player: QualityPlayer | null = document.getElementById(PLAYER_ID);
  if (!player?.setPlaybackQualityRange) return;
  if (document.documentElement.getAttribute(PERFORMANCE_ATTRIBUTE) === SOUND_ONLY) {
    lowered ??= {
      preference: localStorage.getItem(PREFERENCE_KEY),
      quality: player.getPlaybackQuality?.() ?? AUTOMATIC,
    };
    player.setPlaybackQualityRange(LOWEST, LOWEST);
    restorePreference(lowered.preference);
  } else if (lowered) {
    player.setPlaybackQualityRange(lowered.quality, lowered.quality);
    restorePreference(lowered.preference);
    lowered = null;
  }
}

new MutationObserver(applyQuality).observe(document.documentElement, {
  attributes: true,
  attributeFilter: [PERFORMANCE_ATTRIBUTE],
});
document.addEventListener("loadedmetadata", applyQuality, true);
applyQuality();
