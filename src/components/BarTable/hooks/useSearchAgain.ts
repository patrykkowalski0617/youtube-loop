import { useState } from "react";

import { heardChordState } from "@/components/PackageSurface";
import { isHeardBefore } from "@/core";
import { usePlayerStore } from "@/hooks";
import { findMusic } from "@/player";

export interface SearchAgain {
  outdated: boolean;
  asking: boolean;
  press: () => void;
  start: () => void;
  close: () => void;
}

export function useSearchAgain(): SearchAgain {
  const outdated = usePlayerStore(
    ({ settings: { grid, points } }) => grid !== null && isHeardBefore(grid, points),
  );
  const [asked, setAsked] = useState(false);
  const start = (): void => {
    setAsked(false);
    void findMusic(heardChordState);
  };
  return {
    outdated,
    asking: outdated && asked,
    press: () => {
      if (outdated) setAsked(!asked);
      else start();
    },
    start,
    close: () => {
      setAsked(false);
    },
  };
}
