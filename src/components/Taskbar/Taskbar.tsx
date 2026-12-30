import { useRef, useState } from "react";

import { Transport, useBurst, useClassToggle } from "@/components/Panel";
import { useLanguage, usePlayerStore, useTranslation, useWatchPage } from "@/hooks";
import { atSpeedTarget } from "@/player";
import { usePanelStore } from "@/store";

import { DrawerItem } from "./elements/DrawerItem";
import { HistoryControls } from "./elements/HistoryControls";
import { PointControls } from "./elements/PointControls";
import { TempoControl } from "./elements/TempoControl";
import { TempoFlyout } from "./elements/TempoFlyout";
import { WindowControls } from "./elements/WindowControls";
import { useTaskbarClearance } from "./hooks";

const MAXED_CLASS = "is-maxed";

export function Taskbar() {
  const t = useTranslation();
  const language = useLanguage();
  const watching = useWatchPage();
  const mounted = usePanelStore((s) => s.mounted);
  const atTarget = usePlayerStore(atSpeedTarget);
  const ref = useRef<HTMLElement>(null);
  useClassToggle(ref, MAXED_CLASS, atTarget);
  useBurst(ref, atTarget);
  useTaskbarClearance(ref);
  const [tempoOpen, setTempoOpen] = useState(false);
  const onVideo = watching && mounted;
  return (
    <>
      <nav ref={ref} id="ytloop-taskbar" lang={language} aria-label={t.windows.taskbar}>
        {onVideo ? (
          <>
            <Transport />
            <TempoControl
              open={tempoOpen}
              onToggle={() => {
                setTempoOpen(!tempoOpen);
              }}
            />
            <PointControls />
            <div className="ytloop-task-group">
              <WindowControls />
            </div>
          </>
        ) : null}
        <div className="ytloop-task-group">
          <DrawerItem tab="saved" />
          <DrawerItem tab="stats" />
          <DrawerItem tab="settings" />
        </div>
        {onVideo ? <HistoryControls /> : null}
      </nav>
      {onVideo ? <TempoFlyout open={tempoOpen} /> : null}
    </>
  );
}
