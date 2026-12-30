import { DRAWER_TRIGGER_ATTRIBUTE } from "@/components/Drawer";
import { SAVED_SVG, SETTINGS_SVG, STATS_SVG } from "@/components/ui";
import { useTranslation } from "@/hooks";
import { type TabId, toggleDrawerTab, useDrawerStore } from "@/store";

const ICONS: Record<TabId, { __html: string }> = {
  saved: { __html: SAVED_SVG },
  stats: { __html: STATS_SVG },
  settings: { __html: SETTINGS_SVG },
};

export function DrawerItem({ tab, labelled = false }: { tab: TabId; labelled?: boolean }) {
  const t = useTranslation();
  const shown = useDrawerStore((s) => s.open && s.tab === tab);
  const name = t.side.tabs[tab];
  return (
    <button
      className="ytloop-task"
      {...{ [DRAWER_TRIGGER_ATTRIBUTE]: tab }}
      data-state={shown ? "open" : "closed"}
      aria-pressed={shown}
      aria-label={name}
      title={name}
      onClick={() => {
        toggleDrawerTab(tab);
      }}
    >
      <span aria-hidden="true" dangerouslySetInnerHTML={ICONS[tab]} />
      {labelled ? <span className="ytloop-task-label">{name}</span> : null}
    </button>
  );
}
