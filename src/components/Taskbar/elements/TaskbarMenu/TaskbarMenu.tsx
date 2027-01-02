import { type CSSProperties, useEffect, useMemo, useRef } from "react";

import { ESCAPE_KEY } from "@/components/ui";
import { ViewSwitches } from "@/components/ViewSwitches";
import { arrangeWindows } from "@/components/WindowFrame";
import { useOutsidePointerDown, useTranslation } from "@/hooks";

interface TaskbarMenuProps {
  at: number;
  onClose: () => void;
}

export function TaskbarMenu({ at, onClose }: TaskbarMenuProps) {
  const t = useTranslation();
  const ref = useRef<HTMLDivElement>(null);
  const inside = useMemo(() => [ref], []);
  useOutsidePointerDown(inside, onClose);
  useEffect(() => {
    const escape = (event: KeyboardEvent) => {
      if (event.key === ESCAPE_KEY) onClose();
    };
    window.addEventListener("keydown", escape, true);
    return () => {
      window.removeEventListener("keydown", escape, true);
    };
  }, [onClose]);
  return (
    <div
      ref={ref}
      className="ytloop-task-menu"
      role="group"
      aria-label={t.settings.viewTab}
      style={{ "--ytloop-menu-at": `${at}px` } as CSSProperties}
    >
      <ViewSwitches className="ytloop-menu-switches" />
      <button
        type="button"
        className="ytloop-menu-action"
        onClick={() => {
          arrangeWindows();
          onClose();
        }}
      >
        {t.windows.arrange}
      </button>
    </div>
  );
}
