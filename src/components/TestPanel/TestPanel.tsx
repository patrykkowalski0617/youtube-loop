import { BarSearch } from "@/components/BarTable";
import { isHeardBefore } from "@/core";
import { usePlayerStore, useTranslation } from "@/hooks";

export function TestPanel() {
  const t = useTranslation();
  const grid = usePlayerStore((s) => s.settings.grid);
  const points = usePlayerStore((s) => s.settings.points);
  if (!grid || !isHeardBefore(grid, points)) return null;
  return (
    <aside className="ytloop-window ytloop-test-panel" aria-label={t.testing.title}>
      <strong>{t.testing.title}</strong>
      <BarSearch message={t.testing.stale} />
    </aside>
  );
}
