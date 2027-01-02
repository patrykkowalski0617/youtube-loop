import { type MouseEvent, useCallback, useRef, useState } from "react";

import { TapeKey } from "@/components/BarTable";
import { Transport, useBurst, useClassToggle } from "@/components/LoopControls";
import { useLanguage, usePlayerStore, useTranslation, useWatchPage } from "@/hooks";
import { atSpeedTarget } from "@/player";
import { useWindowsStore } from "@/store";

import { BarsFlyout } from "./elements/BarsFlyout";
import { DrawerItem } from "./elements/DrawerItem";
import { HistoryControls } from "./elements/HistoryControls";
import { TaskbarItem } from "./elements/TaskbarItem";
import { TaskbarMenu } from "./elements/TaskbarMenu";
import { TempoControl } from "./elements/TempoControl";
import { TempoFlyout } from "./elements/TempoFlyout";
import { WindowControls } from "./elements/WindowControls";
import { useTaskbarClearance } from "./hooks";

const MAXED_CLASS = "is-maxed";

export function Taskbar() {
  const t = useTranslation();
  const language = useLanguage();
  const watching = useWatchPage();
  const mounted = useWindowsStore((s) => s.mounted);
  const atTarget = usePlayerStore(atSpeedTarget);
  const ref = useRef<HTMLElement>(null);
  useClassToggle(ref, MAXED_CLASS, atTarget);
  useBurst(ref, atTarget);
  useTaskbarClearance(ref);
  const listening = usePlayerStore(
    (s) => s.beatTask.kind === "working" && s.global.windows.bars.mode === "minimized",
  );
  const onVideo = watching && mounted;
  const [menuAt, setMenuAt] = useState<number | null>(null);
  const closeMenu = useCallback(() => {
    setMenuAt(null);
  }, []);
  const openMenu = (event: MouseEvent<HTMLElement>) => {
    if (!onVideo) return;
    event.preventDefault();
    setMenuAt(event.clientX - event.currentTarget.getBoundingClientRect().left);
  };
  return (
    <>
      <nav
        ref={ref}
        id="ytloop-taskbar"
        lang={language}
        aria-label={t.windows.taskbar}
        onContextMenu={openMenu}
      >
        {onVideo ? (
          <>
            <Transport />
            <div className="ytloop-task-group">
              <TempoControl />
              <TaskbarItem id="fragments" />
              <TaskbarItem id="bars" face={listening ? <TapeKey /> : undefined} />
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
        {onVideo && menuAt !== null ? <TaskbarMenu at={menuAt} onClose={closeMenu} /> : null}
      </nav>
      {onVideo ? <TempoFlyout /> : null}
      {onVideo ? <BarsFlyout /> : null}
    </>
  );
}
