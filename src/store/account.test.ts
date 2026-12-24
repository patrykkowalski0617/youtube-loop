import { describe, expect, it, vi } from "vitest";

import { type SyncState } from "../sync";

import { accountState, setAccountState, watchAccountState } from "./account";

const SIGNED_IN: SyncState = {
  status: "signed-in",
  account: null,
  lastError: null,
  lastSyncedAt: null,
};

describe("account state", () => {
  it("is unknown until the worker answers, then holds its state and tells watchers", () => {
    expect(accountState()).toBeNull();
    const watcher = vi.fn();
    const stop = watchAccountState(watcher);
    setAccountState(SIGNED_IN);
    stop();
    setAccountState(SIGNED_IN);
    expect(accountState()).toBe(SIGNED_IN);
    expect(watcher).toHaveBeenCalledOnce();
  });
});
