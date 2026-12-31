import { useTranslation } from "@/hooks";
import { useDrawerStore } from "@/store";
import { AccountRow } from "../AccountRow";
import { LanguageSelect } from "../LanguageSelect";
import { ShortcutList } from "../ShortcutList";
import { StatSection } from "../StatSection";

import { NoteLabelSetting } from "./elements/NoteLabelSetting";
import { extensionVersion } from "./helpers";

export function SettingsTab() {
  const t = useTranslation();
  const open = useDrawerStore((s) => s.open);
  return (
    <>
      <div className="ytloop-setting-rows">
        <LanguageSelect key={String(open)} />
      </div>
      <NoteLabelSetting />
      <ShortcutList />
      <StatSection heading={t.settings.accountHeading}>
        <AccountRow />
      </StatSection>
      <p className="ytloop-version">
        {t.panel.title} {t.panel.version(extensionVersion())}
      </p>
    </>
  );
}
