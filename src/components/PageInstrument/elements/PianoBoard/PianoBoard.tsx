import { useMemo } from "react";

import { Piano } from "@patryk/instrument/piano";

import { PackageSurface } from "@/components/PackageSurface";
import { boardStateOf } from "@/components/PackageSurface";
import { type FretPoint } from "@/core";
import { usePlayerStore } from "@/hooks";

export function PianoBoard({ point }: { point: FretPoint | null }) {
  const showIntervals = usePlayerStore((s) => s.global.showIntervals);
  const state = useMemo(() => boardStateOf(point?.state ?? null), [point?.state]);
  return (
    <PackageSurface>
      <Piano state={state} showIntervals={showIntervals} />
    </PackageSurface>
  );
}
