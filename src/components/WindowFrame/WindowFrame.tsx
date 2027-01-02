import { type CSSProperties, type ReactNode, type RefObject, useRef } from "react";

import { WINDOW_ICONS } from "@/components/ui";
import { WindowHead } from "@/components/WindowHead";
import { type DOCKED_IDS, joinClasses } from "@/core";
import { useLanguage, usePresence, useTranslation } from "@/hooks";
import { setWindowMode } from "@/player";
import { raiseWindow, useWindowStackStore } from "@/store";

import { useDockArrangement, useWindowPlacement } from "./hooks";

interface WindowFrameProps {
  id: (typeof DOCKED_IDS)[number];
  elementId: string;
  shown: boolean;
  title: ReactNode;
  actions?: ReactNode;
  headId?: string;
  windowRef?: RefObject<HTMLDivElement | null>;
  children: ReactNode;
}

export function WindowFrame(props: WindowFrameProps) {
  const { id, elementId, shown, title, actions, headId, children } = props;
  const t = useTranslation();
  const language = useLanguage();
  const depth = useWindowStackStore((s) => s.order.indexOf(id));
  const ownRef = useRef<HTMLDivElement>(null);
  const ref = props.windowRef ?? ownRef;
  const startDrag = useWindowPlacement(id, ref, shown);
  useDockArrangement(id, ref, shown);
  const { present, phase, rest } = usePresence(shown);
  return (
    <div
      id={elementId}
      ref={ref}
      className={joinClasses("ytloop-window", `ytloop-window-${id}`)}
      data-window={id}
      lang={language}
      hidden={!present}
      data-motion
      data-phase={phase}
      onAnimationEnd={(event) => {
        if (event.target === event.currentTarget) rest();
      }}
      style={{ "--ytloop-stack": depth } as CSSProperties}
      onMouseDown={startDrag}
      onPointerDownCapture={() => {
        raiseWindow(id);
      }}
    >
      <WindowHead
        id={headId}
        title={
          <>
            <span
              className="ytloop-window-icon"
              aria-hidden="true"
              dangerouslySetInnerHTML={WINDOW_ICONS[id]}
            />
            {title}
          </>
        }
        actions={actions}
        movable
        leave="minimize"
        leaveLabel={t.windows.minimize(t.windows.names[id])}
        onLeave={() => {
          setWindowMode(id, "minimized");
        }}
      />
      {children}
    </div>
  );
}
