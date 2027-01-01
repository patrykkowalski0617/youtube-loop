import { formatTimePrecise, type Fragment, joinClasses, PERCENT } from "@/core";
import { useTranslation } from "@/hooks";
import { useFragmentSelection } from "@/store";

const TIME_CLASS = "ytloop-timeline-time";
const RAISED_CLASS = "is-raised";

interface HoverTimeProps {
  fragments: Fragment[];
  duration: number;
  raised: boolean;
}

export function HoverTime({ fragments, duration, raised }: HoverTimeProps) {
  const t = useTranslation();
  const hovered = useFragmentSelection((s) => s.hovered);
  const fragment = fragments.find((f) => f.id === hovered);
  if (!fragment) return null;
  return (
    <div
      className={joinClasses(TIME_CLASS, raised && RAISED_CLASS)}
      style={{ left: `${(fragment.start / duration) * PERCENT}%` }}
    >
      {t.fragments.range(formatTimePrecise(fragment.start), formatTimePrecise(fragment.end))}
    </div>
  );
}
