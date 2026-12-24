import {
  isSyncConfigured,
  messaging,
  SYNC_MESSAGE,
  type SyncMessage,
  type SyncState,
} from "../sync";

import { setAccountState } from "./account";

const send = async (type: SyncMessage["type"]): Promise<SyncState | null> => {
  const runtime = messaging();
  if (!isSyncConfigured || !runtime) return null;
  try {
    return await runtime.sendMessage({ type });
  } catch {
    return null;
  }
};

export async function switchAccount(signedIn: boolean): Promise<void> {
  const next = await send(signedIn ? SYNC_MESSAGE.signOut : SYNC_MESSAGE.signIn);
  if (next) setAccountState(next);
}

export function watchAccount(): void {
  const runtime = messaging();
  if (!isSyncConfigured || !runtime) return;
  runtime.onMessage.addListener((message: unknown) => {
    const m = message as SyncMessage | undefined;
    if (m?.type === SYNC_MESSAGE.stateChanged) setAccountState(m.state);
  });
  void send(SYNC_MESSAGE.getState).then((next) => {
    if (next) setAccountState(next);
  });
}
