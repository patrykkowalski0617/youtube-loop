export const PLAYER_VIDEO_SELECTOR = "#movie_player video";
const VIDEO_SELECTOR = `#movie_player video.html5-main-video, video.html5-main-video, ${PLAYER_VIDEO_SELECTOR}`;
const TITLE_SELECTOR =
  "ytd-watch-metadata #title h1, #title h1.ytd-watch-metadata, h1.ytd-watch-metadata";
const DOCUMENT_TITLE_SUFFIX = /\s*-\s*YouTube\s*$/;
const WATCH_PATH = "/watch";
const WATCH_URL = "https://www.youtube.com/watch?v=";
const VIDEO_ID_PARAM = "v";
const START_PARAM = "&t=";
const SECONDS_SUFFIX = "s";
const THUMBNAIL_URL = "https://i.ytimg.com/vi/";
const THUMBNAIL_FILE = "/mqdefault.jpg";

const AD_SELECTOR = "#movie_player.ad-showing";

export const PROGRESS_BAR_SELECTOR = ".ytp-progress-bar";
export const PLAYER_SELECTOR = "#movie_player, .html5-video-player";
export const NAVIGATE_FINISH_EVENT = "yt-navigate-finish";

export const getVideoElement = (): HTMLVideoElement | null =>
  document.querySelector<HTMLVideoElement>(VIDEO_SELECTOR);

export const getPlayerElement = (): HTMLElement | null =>
  document.querySelector<HTMLElement>(PLAYER_SELECTOR);

export const isAdShowing = (): boolean => document.querySelector(AD_SELECTOR) !== null;

export const isWatchPage = (): boolean => location.pathname.startsWith(WATCH_PATH);

export function getVideoId(): string | null {
  try {
    return new URL(location.href).searchParams.get(VIDEO_ID_PARAM);
  } catch {
    return null;
  }
}

export function getVideoTitle(fallback: string): string {
  const heading = document.querySelector(TITLE_SELECTOR)?.textContent.trim() ?? "";
  if (heading) return heading;
  const fromDocument = document.title.replace(DOCUMENT_TITLE_SUFFIX, "").trim();
  return fromDocument || fallback;
}

export function watchUrl(videoId: string, startSeconds?: number): string {
  const url = WATCH_URL + encodeURIComponent(videoId);
  if (startSeconds == null) return url;
  return `${url}${START_PARAM}${Math.floor(startSeconds)}${SECONDS_SUFFIX}`;
}

export const thumbnailUrl = (videoId: string): string =>
  THUMBNAIL_URL + encodeURIComponent(videoId) + THUMBNAIL_FILE;
