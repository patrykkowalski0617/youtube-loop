import { videoIdFromEditedKey, videoIdFromRemovedKey } from "../storage";
import {
  type AccountSnapshot,
  isSyncConfigured,
  observeAccount,
  pushVideos,
  requestGoogleIdToken,
  runFullSync,
  signInWithGoogleIdToken,
  signOutAccount,
  SYNC_MESSAGE,
  type SyncMessage,
  type SyncState,
  unconfiguredState,
} from "../sync/internal";

import { broadcastToTabs } from "./broadcastToTabs";

const PUSH_DEBOUNCE_MS = 1500;

let state: SyncState = isSyncConfigured
  ? { status: "loading", account: null, lastError: null, lastSyncedAt: null }
  : unconfiguredState();

let syncing = Promise.resolve();
let pushTimer: ReturnType<typeof setTimeout> | null = null;
const pendingVideoIds = new Set<string>();

function setState(patch: Partial<SyncState>): void {
  state = { ...state, ...patch };
  void broadcastToTabs({ type: SYNC_MESSAGE.stateChanged, state });
}

const errorText = (e: unknown): string => (e instanceof Error ? e.message : String(e));

async function syncWith(run: () => Promise<number | null>): Promise<void> {
  try {
    const syncedAt = await run();
    setState({ lastSyncedAt: syncedAt ?? state.lastSyncedAt, lastError: null });
  } catch (e) {
    console.error("[ytloop] sync failed", e);
    setState({ lastError: errorText(e) });
  }
}

function inTurn(run: () => Promise<number | null>): Promise<void> {
  syncing = syncing.then(() => syncWith(run));
  return syncing;
}

function broadcastPulled(): void {
  void broadcastToTabs({ type: SYNC_MESSAGE.pulled });
}

function onAccountChanged(account: AccountSnapshot | null): void {
  setState({ account, status: account ? "signed-in" : "signed-out" });
  if (!account) return;
  void inTurn(runFullSync).then(broadcastPulled);
}

function flushPush(): void {
  pushTimer = null;
  const ids = [...pendingVideoIds];
  pendingVideoIds.clear();
  if (!ids.length || state.status !== "signed-in") return;
  void inTurn(() => pushVideos(ids));
}

function queuePush(videoIds: string[]): void {
  for (const id of videoIds) pendingVideoIds.add(id);
  if (pushTimer) clearTimeout(pushTimer);
  pushTimer = setTimeout(flushPush, PUSH_DEBOUNCE_MS);
}

const videosChangedHere = (changes: Record<string, chrome.storage.StorageChange>): string[] =>
  Object.entries(changes)
    .filter(([, { newValue }]) => newValue !== undefined)
    .flatMap(([key]) => videoIdFromEditedKey(key) ?? videoIdFromRemovedKey(key) ?? []);

async function signIn(): Promise<void> {
  try {
    await signInWithGoogleIdToken(await requestGoogleIdToken());
  } catch (e) {
    console.error("[ytloop] sign-in failed", e);
    setState({ lastError: errorText(e) });
  }
}

function handleMessage(message: unknown, sendResponse: (response: SyncState) => void): boolean {
  const type = (message as SyncMessage | undefined)?.type;
  if (type === SYNC_MESSAGE.getState) {
    sendResponse(state);
    return false;
  }
  if (type === SYNC_MESSAGE.signIn) {
    void signIn().then(() => {
      sendResponse(state);
    });
    return true;
  }
  if (type === SYNC_MESSAGE.signOut) {
    void signOutAccount().then(() => {
      sendResponse(state);
    });
    return true;
  }
  return false;
}

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) =>
  handleMessage(message, sendResponse),
);

chrome.storage.onChanged.addListener((changes, areaName) => {
  if (areaName !== "local" || state.status !== "signed-in") return;
  const ids = videosChangedHere(changes);
  if (ids.length) queuePush(ids);
});

if (isSyncConfigured) observeAccount(onAccountChanged);
