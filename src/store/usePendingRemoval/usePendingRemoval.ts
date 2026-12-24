import { useSyncExternalStore } from "react";

import { isPendingRemoval, secondsLeft, watchRemovals } from "../savedRemovals";

export const usePendingRemoval = (videoId: string): number | null =>
  useSyncExternalStore(watchRemovals, () =>
    isPendingRemoval(videoId) ? secondsLeft(videoId) : null,
  );
