import { Segmented } from "@/components/Segmented";
import { StatSection } from "@/components/StatSection";
import { usePlayerStore, useTranslation } from "@/hooks";
import { setVideoOff } from "@/player";

export function VideoSetting() {
  const t = useTranslation();
  const videoOff = usePlayerStore((s) => s.global.videoOff);
  return (
    <StatSection heading={t.settings.videoHeading}>
      <Segmented
        choices={[
          { value: "on", label: t.settings.videoOn },
          { value: "off", label: t.settings.videoOff },
        ]}
        current={videoOff ? "off" : "on"}
        onPick={(value) => {
          setVideoOff(value === "off");
        }}
      />
    </StatSection>
  );
}
