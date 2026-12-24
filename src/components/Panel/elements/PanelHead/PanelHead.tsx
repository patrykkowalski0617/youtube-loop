import { useTranslation } from "@/hooks";
import { setPanelShown } from "@/store";
import { extensionVersion } from "@/ui";
import { panelIds } from "../../helpers";
import { HistoryControls } from "../HistoryControls";

const hidePanel = (): void => {
  setPanelShown(false);
};

export function PanelHead() {
  const t = useTranslation();
  return (
    <header className="ytloop-head" id={panelIds.drag}>
      <span className="ytloop-brand">
        {t.panel.title}
        <small className="ytloop-version">{t.panel.version(extensionVersion())}</small>
      </span>
      <HistoryControls />
      <button
        id={panelIds.close}
        className="ytloop-icon-btn"
        title={t.panel.hidePanel}
        onClick={hidePanel}
      >
        {t.common.close}
      </button>
    </header>
  );
}
