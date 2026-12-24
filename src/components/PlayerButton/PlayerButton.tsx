import { createPortal } from "react-dom";

import { LOOP_SVG } from "@/components/ui";
import { useHostNode, useHostSlot, useTranslation } from "@/hooks";
import { togglePanel, usePanelStore } from "@/store";
import { RIGHT_CONTROLS_SELECTOR } from "@/youtube";

import { ACTIVE_BUTTON_CLASS, PLAYER_BUTTON_ID } from "./helpers";

import "./PlayerButton.css";

const BUTTON_CLASS = "ytp-button ytloop-ytp-button";
const ICON = { __html: LOOP_SVG };

export function PlayerButton() {
  const t = useTranslation();
  const visible = usePanelStore((s) => s.visible);
  const slot = useHostSlot(useHostNode(RIGHT_CONTROLS_SELECTOR));
  if (!slot) return null;
  return createPortal(
    <button
      id={PLAYER_BUTTON_ID}
      className={visible ? `${BUTTON_CLASS} ${ACTIVE_BUTTON_CLASS}` : BUTTON_CLASS}
      title={t.playerButton.title}
      onClick={togglePanel}
      dangerouslySetInnerHTML={ICON}
    />,
    slot,
  );
}
