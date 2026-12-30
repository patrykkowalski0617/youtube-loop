import { useRef } from "react";

import { Transport, useBurst, useClassToggle } from "@/components/Panel";
import { useLanguage, usePlayerStore, useTranslation, useWatchPage } from "@/hooks";
import { atSpeedTarget } from "@/player";
import { usePanelStore } from "@/store";

import { DrawerItem } from "./elements/DrawerItem";
import { HistoryControls } from "./elements/HistoryControls";
import { TempoControl } from "./elements/TempoControl";
import { WindowControls } from "./elements/WindowControls";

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
  const onVideo = watching && mounted;
  return (
    <nav ref={ref} id="ytloop-taskbar" lang={language} aria-label={t.windows.taskbar}>
      {onVideo ? (
        <>
          <Transport />
          <TempoControl />
          <div className="ytloop-task-group">
            <WindowControls />
          </div>
        </>
      ) : null}
      <div className="ytloop-task-group">
        <DrawerItem tab="saved" labelled />
        <DrawerItem tab="stats" />
        <DrawerItem tab="settings" />
      </div>
      {onVideo ? <HistoryControls /> : null}
    </nav>
  );
}
