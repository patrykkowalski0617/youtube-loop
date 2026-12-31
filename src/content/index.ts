import { mountApp } from "../App";
import {
  adoptPulledData,
  attachVideo,
  hasMarks,
  loadForVideo,
  loadGlobal,
  noteSavedChanged,
  playerState,
  setDocked,
} from "../player";
import { listenForShortcuts } from "../shortcuts";
import {
  autoOpenPanel,
  mountPanel,
  notePageChanged,
  panelState,
  panelStore,
  unmountPanel,
  watchAccount,
} from "../store";
import { isSyncConfigured, messaging, SYNC_MESSAGE, type SyncMessage } from "../sync";
import { getVideoElement, getVideoId, isWatchPage, NAVIGATE_FINISH_EVENT } from "../youtube";

import "../styles/content.css";

const NAVIGATION_SETTLE_MS = 300;

async function init(): Promise<void> {
  if (!isWatchPage()) {
    unmountPanel();
    await loadGlobal();
    return;
  }
  attachVideo();
  await loadGlobal();
  mountPanel();
  await loadForVideo(getVideoId());
  autoOpenPanel(playerState().videoId, hasMarks());
  noteSavedChanged();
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
    void adoptPulledData().then(() => {
      noteSavedChanged();
    });
  });
}

function followPanel(): void {
  setDocked(panelState().visible);
  panelStore.subscribe(({ visible }) => {
    setDocked(visible);
  });
}

function bootstrap(): void {
  window.addEventListener(NAVIGATE_FINISH_EVENT, onNavigate);
  document.addEventListener(NAVIGATE_FINISH_EVENT, onNavigate);
  listenForShortcuts();
  watchPulledData();
  watchAccount();
  followPanel();
  const observer = new MutationObserver(() => {
    notePageChanged();
    if (!isWatchPage()) return;
    if (!getVideoElement() || !panelState().mounted) void init();
  });
  observer.observe(document.documentElement, { childList: true, subtree: true });
  mountApp();
  void init();
}

bootstrap();
