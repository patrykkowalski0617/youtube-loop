import { StatSection } from "@/components/StatSection";
import { ViewSwitches } from "@/components/ViewSwitches";
import { useTranslation } from "@/hooks";

export function ViewSetting() {
  const t = useTranslation();
  return (
    <StatSection heading={t.settings.viewHeading} hint={t.settings.viewHint}>
      <ViewSwitches />
    </StatSection>
  );
}
