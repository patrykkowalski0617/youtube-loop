import { lazy, Suspense } from "react";
import { createPortal } from "react-dom";

import { usePointInForce, useSurfaceNode, useWindowShown } from "@/hooks";
import { usePanelStore } from "@/store";

const FretboardBoard = lazy(() =>
  import("./elements/FretboardBoard").then((m) => ({ default: m.FretboardBoard })),
);

const SURFACE_ID = "ytloop-fretboard-surface";
const FRETBOARD_ID = "ytloop-fretboard";

export function PageFretboard() {
  const node = useSurfaceNode(document.body, SURFACE_ID, FRETBOARD_ID);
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
