import { mountApp } from "../App";
import { singleRun } from "../core";
import {
  adoptPulledData,
  attachVideo,
  hasMarks,
  loadForVideo,
  loadGlobal,
  noteSavedChanged,
  playerState,
  runtime,
  setDocked,
  watchSaves,
} from "../player";
import { listenForShortcuts } from "../shortcuts";
import {
  autoOpenWindows,
  mountWindows,
  notePageChanged,
  unmountWindows,
  watchAccount,
  windowsState,
  windowsStore,
} from "../store";
import { isSyncConfigured, messaging, SYNC_MESSAGE, type SyncMessage } from "../sync";
import { getVideoElement, getVideoId, isWatchPage, NAVIGATE_FINISH_EVENT } from "../youtube";

import "../styles/content.css";

const NAVIGATION_SETTLE_MS = 300;

async function init(): Promise<void> {
  if (!isWatchPage()) {
    unmountWindows();
    await loadGlobal();
    return;
  }
  attachVideo();
  await loadGlobal();
  mountWindows();
  await loadForVideo(getVideoId());
  autoOpenWindows(playerState().videoId, hasMarks());
  noteSavedChanged();
}

const setup = singleRun(init);

let settling: ReturnType<typeof setTimeout> | undefined;

function onNavigate(): void {
  clearTimeout(settling);
  settling = setTimeout(setup.restart, NAVIGATION_SETTLE_MS);
}

function watchPulledData(): void {
  const messages = messaging();
  if (!isSyncConfigured || !messages) return;
  messages.onMessage.addListener((message: unknown) => {
    if ((message as SyncMessage | undefined)?.type !== SYNC_MESSAGE.pulled) return;
    if (!isWatchPage()) return;
    void adoptPulledData().then(() => {
      noteSavedChanged();
    });
  });
}

function followPanel(): void {
  setDocked(windowsState().visible);
  windowsStore.subscribe(({ visible }) => {
    setDocked(visible);
  });
}

function bootstrap(): void {
  window.addEventListener(NAVIGATE_FINISH_EVENT, onNavigate);
  document.addEventListener(NAVIGATE_FINISH_EVENT, onNavigate);
  listenForShortcuts();
  watchPulledData();
  watchAccount();
  watchSaves();
  followPanel();
  const observer = new MutationObserver(() => {
    notePageChanged();
    if (!isWatchPage()) return;
    if (!runtime.video?.isConnected) attachVideo();
    if (!getVideoElement() || !windowsState().mounted) setup.start();
  });
  observer.observe(document.documentElement, { childList: true, subtree: true });
  mountApp();
  setup.start();
}

bootstrap();
