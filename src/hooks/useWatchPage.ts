import { useSyncExternalStore } from "react";

import { watchPage } from "@/store";
import { isWatchPage } from "@/youtube";

export const useWatchPage = (): boolean => useSyncExternalStore(watchPage, isWatchPage);
