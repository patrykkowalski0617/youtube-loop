import { useTranslation } from "@/hooks";
import { useDrawerStore } from "@/store";
import { AccountRow } from "../AccountRow";
import { LanguageSelect } from "../LanguageSelect";
import { ShortcutList } from "../ShortcutList";
import { StatSection } from "../StatSection";

import "./SettingsTab.css";

export function SettingsTab() {
  const t = useTranslation();
  const open = useDrawerStore((s) => s.open);
  return (
    <>
      <StatSection heading={t.settings.heading} hint={t.settings.languageHint}>
        <div className="ytloop-setting-rows">
          <LanguageSelect key={String(open)} />
        </div>
      </StatSection>
      <ShortcutList />
      <StatSection heading={t.settings.accountHeading}>
        <AccountRow />
      </StatSection>
    </>
  );
}
