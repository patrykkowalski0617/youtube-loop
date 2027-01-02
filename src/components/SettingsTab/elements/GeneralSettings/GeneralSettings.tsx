import { AccountRow } from "@/components/AccountRow";
import { LanguageSelect } from "@/components/LanguageSelect";
import { ShortcutList } from "@/components/ShortcutList";
import { StatSection } from "@/components/StatSection";
import { useTranslation } from "@/hooks";
import { useDrawerStore } from "@/store";
import { NeckRangeSetting } from "../NeckRangeSetting";
import { NoteLabelSetting } from "../NoteLabelSetting";
import { PerformanceSetting } from "../PerformanceSetting";
import { TargetsAheadSetting } from "../TargetsAheadSetting";
import { VideoSetting } from "../VideoSetting";

export function GeneralSettings() {
  const t = useTranslation();
  const open = useDrawerStore((s) => s.open);
  return (
    <>
      <div className="ytloop-setting-rows">
        <LanguageSelect key={String(open)} />
      </div>
      <NoteLabelSetting />
      <NeckRangeSetting />
      <TargetsAheadSetting />
      <VideoSetting />
      <PerformanceSetting />
      <ShortcutList />
      <StatSection heading={t.settings.accountHeading}>
        <AccountRow />
      </StatSection>
    </>
  );
}
