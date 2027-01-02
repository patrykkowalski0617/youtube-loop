import { useState } from "react";

import { Segmented } from "@/components/Segmented";
import { useTranslation } from "@/hooks";

import { GeneralSettings } from "./elements/GeneralSettings";
import { ViewSetting } from "./elements/ViewSetting";
import { extensionVersion } from "./helpers";

type Section = "general" | "view";

export function SettingsTab() {
  const t = useTranslation();
  const [section, setSection] = useState<Section>("general");
  return (
    <>
      <Segmented<Section>
        className="ytloop-settings-tabs"
        choices={[
          { value: "general", label: t.settings.generalTab },
          { value: "view", label: t.settings.viewTab },
        ]}
        current={section}
        onPick={setSection}
      />
      {section === "general" ? <GeneralSettings /> : <ViewSetting />}
      <p className="ytloop-version">
        {t.panel.title} {t.panel.version(extensionVersion())}
      </p>
    </>
  );
}
