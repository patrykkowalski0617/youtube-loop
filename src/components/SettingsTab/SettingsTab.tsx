import { useTranslation } from "@/hooks";
import { AccountRow } from "../AccountRow";
import { LanguageSelect } from "../LanguageSelect";
import { ShortcutList } from "../ShortcutList";
import { StatSection } from "../StatSection";

import "./SettingsTab.css";

export function SettingsTab() {
  const t = useTranslation();
  return (
    <>
      <StatSection heading={t.settings.heading} hint={t.settings.languageHint}>
        <div className="ytloop-setting-rows">
          <LanguageSelect />
        </div>
      </StatSection>
      <ShortcutList />
      <StatSection heading={t.settings.accountHeading}>
        <AccountRow />
      </StatSection>
    </>
  );
}
