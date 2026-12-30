import { CLOSE_SVG } from "@/components/ui";
import { useTranslation } from "@/hooks";
import { setPanelShown } from "@/store";
import { extensionVersion, panelIds } from "../../helpers";
import { FretboardToggle } from "../FretboardToggle";
import { HistoryControls } from "../HistoryControls";

const CLOSE_ICON = { __html: CLOSE_SVG };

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
      <FretboardToggle />
      <button
        id={panelIds.close}
        className="ytloop-icon-btn"
        title={t.panel.hidePanel}
        aria-label={t.panel.hidePanel}
        onClick={hidePanel}
        dangerouslySetInnerHTML={CLOSE_ICON}
      />
    </header>
  );
}
