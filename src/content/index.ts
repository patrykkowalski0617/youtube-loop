import { mountApp } from "../App";
import { onLanguageChange } from "../i18n";
import {
  attachVideo,
  hasFragments,
  loadForVideo,
  loadGlobal,
  playerState,
  subscribe,
} from "../player";
import { notePageChanged } from "../store";
import { isSyncConfigured, messaging, SYNC_MESSAGE, type SyncMessage } from "../sync";
import {
  applyLanguage,
  applyStoredPanelPosition,
  autoOpenPanel,
  listenForShortcuts,
  mountPanel,
  PANEL_ID,
  refreshTab,
  removeTimeline,
  syncPanel,
  unmountPanel,
  updateTimeline,
  watchAccount,
} from "../ui";
import { getVideoElement, getVideoId, isWatchPage, NAVIGATE_FINISH_EVENT } from "../youtube";

import "../styles/content.css";

const NAVIGATION_SETTLE_MS = 300;
const TIMELINE_TICK_MS = 500;

function leaveWatchPage(): void {
  unmountPanel();
  removeTimeline();
}

async function init(): Promise<void> {
  if (!isWatchPage()) {
    leaveWatchPage();
    await loadGlobal();
    return;
  }
  attachVideo();
  await loadGlobal();
  mountPanel();
  await loadForVideo(getVideoId());
  autoOpenPanel(playerState().videoId, hasFragments());
  syncPanel("saved");
}

function onNavigate(): void {
  setTimeout(() => void init(), NAVIGATION_SETTLE_MS);
}

function watchPulledData(): void {
  const runtime = messaging();
  if (!isSyncConfigured || !runtime) return;
  runtime.onMessage.addListener((message: unknown) => {
    if ((message as SyncMessage | undefined)?.type !== SYNC_MESSAGE.pulled) return;
    if (!isWatchPage()) return;
    void loadForVideo(getVideoId()).then(() => {
      syncPanel("saved");
    });
  });
}

function timelineTick(): void {
  if (isWatchPage()) updateTimeline();
  requestAnimationFrame(() => setTimeout(timelineTick, TIMELINE_TICK_MS));
}

function bootstrap(): void {
  subscribe((kind) => {
    if (kind !== "settings" && kind !== "fragments") return;
    updateTimeline();
  });
  window.addEventListener(NAVIGATE_FINISH_EVENT, onNavigate);
  document.addEventListener(NAVIGATE_FINISH_EVENT, onNavigate);
  listenForShortcuts();
  window.addEventListener("resize", applyStoredPanelPosition);
  watchPulledData();
  watchAccount(() => {
    refreshTab("settings");
  });
  onLanguageChange(applyLanguage);
  const observer = new MutationObserver(() => {
    notePageChanged();
    if (!isWatchPage()) return;
    if (!getVideoElement() || !document.getElementById(PANEL_ID)) void init();
  });
  observer.observe(document.documentElement, { childList: true, subtree: true });
  timelineTick();
  mountApp();
  void init();
}

bootstrap();
