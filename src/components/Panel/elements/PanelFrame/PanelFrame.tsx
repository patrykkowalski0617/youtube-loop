import { useRef } from "react";

import { WindowFrame } from "@/components/WindowFrame";
import { usePlayerStore, useTranslation, useWindowShown } from "@/hooks";
import { atSpeedTarget } from "@/player";
import { usePanelStore } from "@/store";
import { extensionVersion, PANEL_ID, panelIds } from "../../helpers";
import { useBurst, useClassToggle, usePanelFlash } from "../../hooks";
import { Stopwatch } from "../Stopwatch";
import { Tempo } from "../Tempo";
import { Transport } from "../Transport";

const MAXED_CLASS = "is-maxed";

export function PanelFrame() {
  const t = useTranslation();
  const shown = useWindowShown("loop");
  const flashes = usePanelStore((s) => s.flashes);
  const atTarget = usePlayerStore(atSpeedTarget);
  const ref = useRef<HTMLDivElement>(null);
  useClassToggle(ref, MAXED_CLASS, atTarget);
  useBurst(ref, atTarget);
  usePanelFlash(ref, flashes);
  return (
    <WindowFrame
      id="loop"
      elementId={PANEL_ID}
      shown={shown}
      headId={panelIds.drag}
      closeId={panelIds.close}
      closable
      windowRef={ref}
      title={
        <>
          {t.panel.title}
          <small className="ytloop-version">{t.panel.version(extensionVersion())}</small>
        </>
      }
    >
      <Stopwatch />
      <Tempo />
      <Transport />
    </WindowFrame>
  );
}
