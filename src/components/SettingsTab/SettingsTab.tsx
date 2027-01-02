import { useState } from "react";

import { Segmented } from "@/components/Segmented";
import { useTranslation } from "@/hooks";

import { GeneralSettings } from "./elements/GeneralSettings";
import { InstrumentsSetting } from "./elements/InstrumentsSetting";
import { extensionVersion } from "./helpers";

type Section = "general" | "instruments";

export function SettingsTab() {
  const t = useTranslation();
  const [section, setSection] = useState<Section>("general");
  return (
    <>
      <Segmented<Section>
        className="ytloop-settings-tabs"
        choices={[
          { value: "general", label: t.settings.generalTab },
          { value: "instruments", label: t.settings.instrumentsTab },
        ]}
        current={section}
        onPick={setSection}
      />
      {section === "general" ? <GeneralSettings /> : <InstrumentsSetting />}
      <p className="ytloop-version">
        {t.panel.title} {t.panel.version(extensionVersion())}
      </p>
    </>
  );
}
