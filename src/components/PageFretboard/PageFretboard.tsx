import { lazy, Suspense } from "react";
import { createPortal } from "react-dom";

import { useHostNode, usePointInForce, useSurfaceNode, useWindowShown } from "@/hooks";
import { usePanelStore } from "@/store";
import { WATCH_COLUMN_SELECTOR } from "@/youtube";

const FretboardBoard = lazy(() =>
  import("./elements/FretboardBoard").then((m) => ({ default: m.FretboardBoard })),
);

const SURFACE_ID = "ytloop-fretboard-surface";
const FRETBOARD_ID = "ytloop-fretboard";

export function PageFretboard() {
  const column = useHostNode(WATCH_COLUMN_SELECTOR);
  const node = useSurfaceNode(column, SURFACE_ID, FRETBOARD_ID, "prepend");
  const mounted = usePanelStore((s) => s.mounted);
  const shown = useWindowShown("fretboard");
  const { point } = usePointInForce();
  if (!node || !mounted || !shown) return null;
  return createPortal(
    <Suspense fallback={null}>
      <FretboardBoard key={point?.id ?? "blank"} point={point} />
    </Suspense>,
    node,
  );
}
