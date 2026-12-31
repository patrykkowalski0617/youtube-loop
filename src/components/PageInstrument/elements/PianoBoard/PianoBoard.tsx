import { useMemo } from "react";

import { Piano } from "@patryk/instrument/piano";

import { PackageSurface } from "@/components/PackageSurface";
import { boardStateOf } from "@/components/PackageSurface";
import { type FretboardState } from "@/core";
import { usePlayerStore } from "@/hooks";

export function PianoBoard({ state: shown }: { state: FretboardState | null }) {
  const showIntervals = usePlayerStore((s) => s.global.showIntervals);
  const state = useMemo(() => boardStateOf(shown), [shown]);
  return (
    <PackageSurface>
      <Piano state={state} showIntervals={showIntervals} />
    </PackageSurface>
  );
}
