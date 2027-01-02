import { Segmented } from "@/components/Segmented";
import { TASK_ITEM_IDS } from "@/core";
import { usePlayerStore, useTranslation } from "@/hooks";
import { toggleViewItem } from "@/player";

export function ViewSwitches({ className }: { className?: string | undefined }) {
  const t = useTranslation();
  const view = usePlayerStore((s) => s.global.view);
  return (
    <Segmented
      {...(className && { className })}
      choices={TASK_ITEM_IDS.map((id) => ({ value: id, label: t.windows.names[id] }))}
      current={view}
      onPick={toggleViewItem}
    />
  );
}
