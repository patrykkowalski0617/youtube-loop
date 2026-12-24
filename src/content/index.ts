import { mountApp } from "../App";
import { onLanguageChange } from "../i18n";
import {
  attachVideo,
  hasFragments,
  loadForVideo,
  loadGlobal,
  playerState,
  removeMarkers,
  subscribe,
  updateMarkers,
} from "../player";
import { notePageChanged } from "../store";
import { isSyncConfigured, messaging, SYNC_MESSAGE, type SyncMessage } from "../sync";
import {
  applyLanguage,
  applyStoredPanelPosition,
  autoOpenPanel,
  listenForShortcuts,
  mountPanel,
  mountSideDrawer,
  PANEL_ID,
  removeTimeline,
  syncPanel,
  unmountPanel,
  updateTimeline,
} from "../ui";
import { getVideoElement, getVideoId, isWatchPage, NAVIGATE_FINISH_EVENT } from "../youtube";

import "../styles/content.css";

const NAVIGATION_SETTLE_MS = 300;
const MARKER_TICK_MS = 500;

function leaveWatchPage(): void {
  unmountPanel();
  removeMarkers();
  removeTimeline();
}

async function init(): Promise<void> {
  if (!isWatchPage()) {
    leaveWatchPage();
    await loadGlobal();
    mountSideDrawer();
    return;
  }
  attachVideo();
  await loadGlobal();
  mountPanel();
  mountSideDrawer();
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

function markerTick(): void {
  if (isWatchPage()) {
    if (playerState().settings.enabled && document.getElementById(PANEL_ID)) updateMarkers();
    updateTimeline();
  }
  requestAnimationFrame(() => setTimeout(markerTick, MARKER_TICK_MS));
}

function bootstrap(): void {
  subscribe((kind) => {
    if (kind !== "settings" && kind !== "fragments") return;
    updateMarkers();
    updateTimeline();
  });
  window.addEventListener(NAVIGATE_FINISH_EVENT, onNavigate);
  document.addEventListener(NAVIGATE_FINISH_EVENT, onNavigate);
  listenForShortcuts();
  window.addEventListener("resize", applyStoredPanelPosition);
  watchPulledData();
  onLanguageChange(applyLanguage);
  const observer = new MutationObserver(() => {
    notePageChanged();
    if (!isWatchPage()) return;
    if (!getVideoElement() || !document.getElementById(PANEL_ID)) void init();
  });
  observer.observe(document.documentElement, { childList: true, subtree: true });
  markerTick();
  mountApp();
  void init();
}

bootstrap();
