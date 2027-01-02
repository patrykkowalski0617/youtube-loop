import { type ComponentType, useRef } from "react";

import { WindowHead } from "@/components/WindowHead";
import { useLanguage, useOutsidePointerDown, useTranslation } from "@/hooks";
import { drawerState, setDrawerOpen, type TabId, useDrawerStore } from "@/store";
import { SavedTab } from "../SavedTab";
import { SettingsTab } from "../SettingsTab";
import { StatsTab } from "../StatsTab";

import { DRAWER_BODY_ID, DRAWER_ID, DRAWER_TRIGGER_ATTRIBUTE } from "./helpers";

const DRAWER_CLASS = "ytloop-drawer";
const OPEN_DRAWER_CLASS = `${DRAWER_CLASS} open`;
const TRIGGER_SELECTOR = `[${DRAWER_TRIGGER_ATTRIBUTE}]`;

const TAB_BODIES: Record<TabId, ComponentType> = {
  saved: SavedTab,
  stats: StatsTab,
  settings: SettingsTab,
};

const closeDrawer = (): void => {
  setDrawerOpen(false);
};

const closeOpenDrawer = (): void => {
  if (drawerState().open) closeDrawer();
};

export function Drawer() {
  const t = useTranslation();
  const language = useLanguage();
  const open = useDrawerStore((s) => s.open);
  const visited = useDrawerStore((s) => s.visited);
  const tab = useDrawerStore((s) => s.tab);
  const drawerRef = useRef<HTMLDivElement>(null);
  useOutsidePointerDown([drawerRef], closeOpenDrawer, TRIGGER_SELECTOR);
  const Body = TAB_BODIES[tab];
  return (
    <div
      ref={drawerRef}
      id={DRAWER_ID}
      className={open ? OPEN_DRAWER_CLASS : DRAWER_CLASS}
      lang={language}
    >
      <WindowHead
        title={t.side.tabs[tab]}
        leave="close"
        leaveLabel={t.side.close}
        onLeave={closeDrawer}
      />
      <div id={DRAWER_BODY_ID} className="ytloop-drawer-body ytloop-scroll">
        {visited ? <Body /> : null}
      </div>
    </div>
  );
}
