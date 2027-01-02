import { type ReactNode } from "react";

import { WINDOW_ICONS } from "@/components/ui";
import { type DOCKED_IDS } from "@/core";
import { usePlayerStore, useTranslation } from "@/hooks";
import { toggleWindow } from "@/player";
import { useWindowsStore } from "@/store";

type DockedId = (typeof DOCKED_IDS)[number];

interface TaskbarItemProps {
  id: DockedId;
  label?: string;
  face?: ReactNode;
}

export function TaskbarItem({ id, label, face }: TaskbarItemProps) {
  const t = useTranslation();
  const active = useWindowsStore((s) => s.visible);
  const mode = usePlayerStore((s) => s.global.windows[id].mode);
  const state = active ? mode : "closed";
  const name = t.windows.names[id];
  return (
    <button
      className="ytloop-task"
      data-task={id}
      data-state={state}
      aria-pressed={state === "open"}
      title={name}
      aria-label={face ? name : undefined}
      onClick={() => {
        toggleWindow(id);
      }}
    >
      {face ?? (
        <>
          <span aria-hidden="true" dangerouslySetInnerHTML={WINDOW_ICONS[id]} />
          <span className="ytloop-task-label">{label ?? name}</span>
        </>
      )}
    </button>
  );
}
