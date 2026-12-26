import { useLayoutEffect, useMemo } from "react";

import { createSurface } from "@/components/ui";

export function useAppendedNode(
  host: Element | null,
  surfaceId: string,
  id: string,
): HTMLElement | null {
  const surface = useMemo(
    () => (host ? createSurface(surfaceId, id) : null),
    [host, surfaceId, id],
  );
  useLayoutEffect(() => {
    if (!host || !surface) return;
    host.appendChild(surface.host);
    return () => {
      surface.host.remove();
    };
  }, [host, surface]);
  return surface?.container ?? null;
}
