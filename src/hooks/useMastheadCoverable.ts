import { useSyncExternalStore } from "react";

import { isMastheadCoverable, watchMasthead } from "@/youtube";

export const useMastheadCoverable = (): boolean =>
  useSyncExternalStore(watchMasthead, isMastheadCoverable);
