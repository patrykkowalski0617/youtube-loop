import { Segmented } from "@/components/Segmented";
import { StatSection } from "@/components/StatSection";
import { usePlayerStore, useTranslation } from "@/hooks";
import { setShowIntervals } from "@/player";

export function NoteLabelSetting() {
  const t = useTranslation();
  const showIntervals = usePlayerStore((s) => s.global.showIntervals);
  return (
    <StatSection heading={t.settings.labelsHeading}>
      <Segmented
        choices={[
          { value: "notes", label: t.fretboard.noteNames },
          { value: "intervals", label: t.fretboard.intervals },
        ]}
        current={showIntervals ? "intervals" : "notes"}
        onPick={(value) => {
          setShowIntervals(value === "intervals");
        }}
      />
    </StatSection>
  );
}
