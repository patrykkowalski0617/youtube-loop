import { type ComponentType, useRef } from "react";
import { createPortal } from "react-dom";

import { type Choice } from "@/components/Segmented";
import { useLanguage, useOutsidePointerDown, useTranslation } from "@/hooks";
import { drawerState, setDrawerOpen, type TabId, updateDrawer, useDrawerStore } from "@/store";
import { SavedTab } from "../SavedTab";
import { Segmented } from "../Segmented";
import { SettingsTab } from "../SettingsTab";
import { StatsTab } from "../StatsTab";

import {
  DRAWER_BODY_ID,
  DRAWER_DOCK_ID,
  DRAWER_HANDLE_ID,
  DRAWER_ID,
  DRAWER_TABS_ID,
} from "./helpers";

import "./Drawer.css";

const DRAWER_CLASS = "ytloop-drawer";
const OPEN_DRAWER_CLASS = `${DRAWER_CLASS} open`;

const TAB_BODIES: Record<TabId, ComponentType> = {
  saved: SavedTab,
  stats: StatsTab,
  settings: SettingsTab,
};

const closeDrawer = (): void => {
  setDrawerOpen(false);
};

const toggleDrawer = (): void => {
  setDrawerOpen(!drawerState().open);
};

const closeOpenDrawer = (): void => {
  if (drawerState().open) closeDrawer();
};

const pickTab = (tab: TabId): void => {
  updateDrawer({ tab });
};

export function Drawer() {
  const t = useTranslation();
  const language = useLanguage();
  const open = useDrawerStore((s) => s.open);
  const visited = useDrawerStore((s) => s.visited);
  const tab = useDrawerStore((s) => s.tab);
  const drawerRef = useRef<HTMLDivElement>(null);
  const handleRef = useRef<HTMLButtonElement>(null);
  useOutsidePointerDown([drawerRef, handleRef], closeOpenDrawer);
  const tabs: Choice<TabId>[] = [
    { value: "saved", label: t.side.tabSaved },
    { value: "stats", label: t.side.tabStats },
    { value: "settings", label: t.side.tabSettings },
  ];
  const Body = TAB_BODIES[tab];
  return (
    <>
      {createPortal(
        <div id={DRAWER_DOCK_ID}>
          <button
            ref={handleRef}
            id={DRAWER_HANDLE_ID}
            className="ytloop-drawer-handle"
            title={t.side.handle}
            onClick={toggleDrawer}
          >
            <span>{t.side.handle}</span>
          </button>
        </div>,
        document.body,
      )}
      {createPortal(
        <div
          ref={drawerRef}
          id={DRAWER_ID}
          className={open ? OPEN_DRAWER_CLASS : DRAWER_CLASS}
          lang={language}
        >
          <div className="ytloop-drawer-head">
            <span>{t.side.title}</span>
            <button className="ytloop-icon-btn" title={t.side.close} onClick={closeDrawer}>
              {t.common.close}
            </button>
          </div>
          <div id={DRAWER_TABS_ID}>
            <Segmented choices={tabs} current={tab} onPick={pickTab} className="ytloop-tabs" />
          </div>
          <div id={DRAWER_BODY_ID} className="ytloop-drawer-body">
            {visited ? <Body /> : null}
          </div>
        </div>,
        document.body,
      )}
    </>
  );
}
