import { useLayoutEffect, useRef } from "react";
import { createPortal } from "react-dom";

import { useLanguage, useOutsidePointerDown, useTranslation } from "@/hooks";
import { drawerState, type TabId, useDrawerStore } from "@/store";
import {
  type Choice,
  DRAWER_BODY_ID,
  DRAWER_DOCK_ID,
  DRAWER_HANDLE_ID,
  DRAWER_ID,
  DRAWER_TABS_ID,
  renderDrawerBody,
  setActiveTab,
  setSideDrawerOpen,
} from "@/ui";
import { Segmented } from "../Segmented";
import { SettingsTab } from "../SettingsTab";
import { StatsTab } from "../StatsTab";

import "./Drawer.css";

const DRAWER_CLASS = "ytloop-drawer";
const OPEN_DRAWER_CLASS = `${DRAWER_CLASS} open`;

const bodyKey = (tab: TabId, open: boolean): string =>
  tab === "saved" ? tab : `${tab}-${String(open)}`;

const closeDrawer = (): void => {
  setSideDrawerOpen(false);
};

const toggleDrawer = (): void => {
  setSideDrawerOpen(!drawerState().open);
};

const closeOpenDrawer = (): void => {
  if (drawerState().open) closeDrawer();
};

export function Drawer() {
  const t = useTranslation();
  const language = useLanguage();
  const open = useDrawerStore((s) => s.open);
  const tab = useDrawerStore((s) => s.tab);
  const drawerRef = useRef<HTMLDivElement>(null);
  const handleRef = useRef<HTMLButtonElement>(null);
  useOutsidePointerDown([drawerRef, handleRef], closeOpenDrawer);
  useLayoutEffect(() => {
    renderDrawerBody();
  }, [open, tab, language]);
  const tabs: Choice<TabId>[] = [
    { value: "saved", label: t.side.tabSaved },
    { value: "stats", label: t.side.tabStats },
    { value: "settings", label: t.side.tabSettings },
  ];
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
            <Segmented choices={tabs} current={tab} onPick={setActiveTab} className="ytloop-tabs" />
          </div>
          <div key={bodyKey(tab, open)} id={DRAWER_BODY_ID} className="ytloop-drawer-body">
            {tab === "settings" ? <SettingsTab /> : null}
            {tab === "stats" ? <StatsTab /> : null}
          </div>
        </div>,
        document.body,
      )}
    </>
  );
}
