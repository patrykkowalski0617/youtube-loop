import { useSyncExternalStore } from "react";

import { type SyncState } from "../../sync";
import { accountState, watchAccountState } from "../account";

export const useAccountStore = (): SyncState | null =>
  useSyncExternalStore(watchAccountState, accountState);
