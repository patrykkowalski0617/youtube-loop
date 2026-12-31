import { usePlayerStore } from "@/hooks";
import { tickPath } from "../../helpers";

const TICKS_CLASS = "ytloop-beat-ticks";

export function BeatTicks({ duration }: { duration: number }) {
  const grid = usePlayerStore((s) => s.settings.grid);
  if (!grid) return null;
  return (
    <svg
      className={TICKS_CLASS}
      viewBox={`0 0 ${duration} 1`}
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <path d={tickPath(grid)} />
    </svg>
  );
}
