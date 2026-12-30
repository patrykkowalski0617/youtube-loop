import { useLayoutEffect, useMemo } from "react";

import { createSurface } from "@/components/ui";

export function useSurfaceNode(
  host: Element | null,
  surfaceId: string,
  id: string,
  place: "append" | "prepend" = "append",
): HTMLElement | null {
  const surface = useMemo(
    () => (host ? createSurface(surfaceId, id) : null),
    [host, surfaceId, id],
  );
  useLayoutEffect(() => {
    if (!host || !surface) return;
    host[place](surface.host);
    return () => {
      surface.host.remove();
    };
  }, [host, surface, place]);
  return surface?.container ?? null;
}
