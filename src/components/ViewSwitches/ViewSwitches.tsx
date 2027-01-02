import { Segmented } from "@/components/Segmented";
import { TASK_ITEM_IDS } from "@/core";
import { useTranslation, useViewShown } from "@/hooks";
import { toggleViewItem } from "@/player";

export function ViewSwitches({ className }: { className?: string | undefined }) {
  const t = useTranslation();
  const shown = useViewShown();
  return (
    <Segmented
      {...(className && { className })}
      choices={TASK_ITEM_IDS.map((id) => ({ value: id, label: t.windows.names[id] }))}
      current={shown}
      onPick={toggleViewItem}
    />
  );
}
