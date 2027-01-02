import { centreAt, type TonalCentre } from "@/core";
import { usePointInForce } from "@/hooks";

import { useSongCentres } from "./useSongCentres";

export function useSongCentre(): TonalCentre | null {
  const { points, point } = usePointInForce();
  return centreAt(useSongCentres(points), point?.time ?? 0)?.centre ?? null;
}
