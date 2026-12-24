import { useState } from "react";

import { useTranslation } from "@/hooks";
import { switchAccount, useAccountStore } from "@/store";
import { isSyncConfigured } from "@/sync";

import { ACCOUNT_ID, accountLabel } from "./helpers";

import "./AccountRow.css";

const ROW_CLASS = "ytloop-account";
const SIGNED_IN_ROW_CLASS = `${ROW_CLASS} signed-in`;

export function AccountRow() {
  const t = useTranslation();
  const state = useAccountStore();
  const [busy, setBusy] = useState(false);
  if (!isSyncConfigured || !state || state.status === "unconfigured")
    return <div id={ACCOUNT_ID} className={ROW_CLASS} hidden />;
  const signedIn = state.status === "signed-in";
  const label = accountLabel(state);
  const toggle = (): void => {
    setBusy(true);
    void switchAccount(signedIn).finally(() => {
      setBusy(false);
    });
  };
  return (
    <div id={ACCOUNT_ID} className={signedIn ? SIGNED_IN_ROW_CLASS : ROW_CLASS}>
      <span className="ytloop-account-label" title={state.lastError ?? label}>
        {label}
      </span>
      <button
        className="ytloop-account-btn"
        disabled={busy || state.status === "loading"}
        onClick={toggle}
      >
        {signedIn ? t.account.signOut : t.account.signIn}
      </button>
      {state.lastError ? (
        <span className="ytloop-account-error" title={state.lastError}>
          {t.account.error}
        </span>
      ) : null}
    </div>
  );
}
