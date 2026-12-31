import { type CSSProperties, type ReactNode, type RefObject, useRef } from "react";

import { joinClasses, type WindowId } from "@/core";
import { useLanguage, usePresence, useTranslation } from "@/hooks";
import { setWindowMode } from "@/player";
import { raiseWindow, useWindowStackStore } from "@/store";

import { WindowHead } from "./elements/WindowHead";
import { useDockArrangement, useWindowPlacement } from "./hooks";

interface WindowFrameProps {
  id: WindowId;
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
  const name = t.windows.names[id];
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
        name={name}
        title={title}
        actions={actions}
        onMinimize={() => {
          setWindowMode(id, "minimized");
        }}
      />
      {children}
    </div>
  );
}
