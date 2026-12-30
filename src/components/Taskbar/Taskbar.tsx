import { WINDOW_IDS } from "@/core";
import { useLanguage, useTranslation, useWatchPage } from "@/hooks";
import { usePanelStore } from "@/store";

import { HistoryControls } from "./elements/HistoryControls";
import { TaskbarItem } from "./elements/TaskbarItem";

export function Taskbar() {
  const t = useTranslation();
  const language = useLanguage();
  const watching = useWatchPage();
  const mounted = usePanelStore((s) => s.mounted);
  if (!watching || !mounted) return null;
  return (
    <nav id="ytloop-taskbar" lang={language} aria-label={t.windows.taskbar}>
      {WINDOW_IDS.map((id) => (
        <TaskbarItem key={id} id={id} />
      ))}
      <HistoryControls />
    </nav>
  );
}
