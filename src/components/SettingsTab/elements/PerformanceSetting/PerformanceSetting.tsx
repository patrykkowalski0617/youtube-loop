import { Segmented } from "@/components/Segmented";
import { StatSection } from "@/components/StatSection";
import { usePlayerStore, useTranslation } from "@/hooks";
import { setPerformanceMode } from "@/player";

export function PerformanceSetting() {
  const t = useTranslation();
  const performance = usePlayerStore((s) => s.global.performance);
  return (
    <StatSection heading={t.settings.performanceHeading}>
      <Segmented
        choices={[
          { value: "full", label: t.settings.performanceFull },
          { value: "light", label: t.settings.performanceLight },
          { value: "audio", label: t.settings.performanceAudio },
        ]}
        current={performance}
        onPick={setPerformanceMode}
      />
    </StatSection>
  );
}
