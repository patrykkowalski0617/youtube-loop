import { Segmented } from "@/components/Segmented";
import { StatSection } from "@/components/StatSection";
import { usePlayerStore, useTranslation } from "@/hooks";
import { setSharedRange } from "@/player";

export function NeckRangeSetting() {
  const t = useTranslation();
  const sharedRange = usePlayerStore((s) => s.global.sharedRange);
  return (
    <StatSection heading={t.settings.rangeHeading}>
      <Segmented
        choices={[
          { value: "chord", label: t.settings.rangePerChord },
          { value: "shared", label: t.settings.rangeShared },
        ]}
        current={sharedRange ? "shared" : "chord"}
        onPick={(value) => {
          setSharedRange(value === "shared");
        }}
      />
    </StatSection>
  );
}
