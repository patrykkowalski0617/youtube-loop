import { MINIMIZE_ALL_SVG, RESTORE_ALL_SVG } from "@/components/ui";
import { DOCKED_IDS, INSTRUMENT_IDS, TASK_ITEM_IDS } from "@/core";
import { usePlayerStore, useTranslation } from "@/hooks";
import { minimizeAllWindows, restoreWindows } from "@/player";
import { usePanelStore } from "@/store";
import { TaskbarItem } from "../TaskbarItem";

const MINIMIZE_ALL_ICON = { __html: MINIMIZE_ALL_SVG };
const RESTORE_ALL_ICON = { __html: RESTORE_ALL_SVG };

export function WindowControls() {
  const t = useTranslation();
  const active = usePanelStore((s) => s.visible);
  const windows = usePlayerStore((s) => s.global.windows);
  const swept = usePlayerStore((s) => s.global.sweptWindows);
  const instruments = usePlayerStore((s) => s.global.instruments);
  const items = TASK_ITEM_IDS.filter(
    (id) => !INSTRUMENT_IDS.includes(id) || instruments.includes(id),
  );
  const anyOpen = DOCKED_IDS.some((id) => windows[id].mode === "open");
  const restores = !anyOpen && swept.some((id) => windows[id].mode === "minimized");
  const label = restores ? t.windows.restoreAll : t.windows.minimizeAll;
  return (
    <>
      {items.map((id) => (
        <TaskbarItem key={id} id={id} />
      ))}
      <button
        className="ytloop-task ytloop-minimize-all"
        title={label}
        aria-label={label}
        disabled={!active || (!anyOpen && !restores)}
        onClick={restores ? restoreWindows : minimizeAllWindows}
        dangerouslySetInnerHTML={restores ? RESTORE_ALL_ICON : MINIMIZE_ALL_ICON}
      />
    </>
  );
}
