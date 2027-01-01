import { Segmented } from "@/components/Segmented";
import { StatSection } from "@/components/StatSection";
import { usePlayerStore, useTranslation } from "@/hooks";
import { setTargetsAhead } from "@/player";

export function TargetsAheadSetting() {
  const t = useTranslation();
  const targetsAhead = usePlayerStore((s) => s.global.targetsAhead);
  return (
    <StatSection heading={t.settings.aheadHeading}>
      <Segmented
        choices={[
          { value: "on", label: t.settings.aheadOn },
          { value: "off", label: t.settings.aheadOff },
        ]}
        current={targetsAhead ? "on" : "off"}
        onPick={(value) => {
          setTargetsAhead(value === "on");
        }}
      />
    </StatSection>
  );
}
