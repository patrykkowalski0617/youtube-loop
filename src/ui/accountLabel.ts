import { t } from "../i18n";
import { type SyncState } from "../sync";

export function accountLabel(s: SyncState): string {
  if (s.status === "signed-in") return s.account?.email ?? s.account?.displayName ?? t.account.on;
  if (s.status === "loading") return t.account.checking;
  return t.account.off;
}
