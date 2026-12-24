import { describe, expect, it } from "vitest";

import { type SyncState } from "../sync";

import { accountLabel } from "./accountLabel";

const state = (over: Partial<SyncState>): SyncState => ({
  status: "signed-out",
  account: null,
  lastError: null,
  lastSyncedAt: null,
  ...over,
});

const ACCOUNT = { uid: "u", email: "player@example.com", displayName: "Player", photoURL: null };

describe("accountLabel", () => {
  it("names the signed-in account by email, then by name, then generically", () => {
    expect(accountLabel(state({ status: "signed-in", account: ACCOUNT }))).toBe(ACCOUNT.email);
    expect(accountLabel(state({ status: "signed-in", account: { ...ACCOUNT, email: null } }))).toBe(
      ACCOUNT.displayName,
    );
    expect(accountLabel(state({ status: "signed-in" }))).toBe("Synced");
  });

  it("says the account is being checked, or that nobody is signed in", () => {
    expect(accountLabel(state({ status: "loading" }))).toBe("Checking account...");
    expect(accountLabel(state({}))).toBe("Not signed in - data stays on this device");
  });
});
