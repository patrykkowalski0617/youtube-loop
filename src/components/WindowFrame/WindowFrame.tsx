import { type CSSProperties, type ReactNode, type RefObject, useRef } from "react";

import { CLOSE_SVG, MINIMIZE_SVG } from "@/components/ui";
import { joinClasses, type WindowId } from "@/core";
import { useLanguage, usePresence, useTranslation } from "@/hooks";
import { closeWindow, setWindowMode } from "@/player";
import { raiseWindow, useWindowStackStore } from "@/store";

import { WINDOW_HEAD_CLASS } from "./helpers";
import { useWindowPlacement } from "./hooks";

const MINIMIZE_ICON = { __html: MINIMIZE_SVG };
const CLOSE_ICON = { __html: CLOSE_SVG };

interface WindowFrameProps {
  id: WindowId;
  elementId: string;
  shown: boolean;
  title: ReactNode;
  actions?: ReactNode;
  headId?: string;
  closable?: boolean;
  windowRef?: RefObject<HTMLDivElement | null>;
  children: ReactNode | ((present: boolean) => ReactNode);
}

export function WindowFrame(props: WindowFrameProps) {
  const { id, elementId, shown, title, actions, headId, closable, children } = props;
  const t = useTranslation();
  const language = useLanguage();
  const depth = useWindowStackStore((s) => s.order.indexOf(id));
  const ownRef = useRef<HTMLDivElement>(null);
  const ref = props.windowRef ?? ownRef;
  const startDrag = useWindowPlacement(id, ref, shown);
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
      <header className={WINDOW_HEAD_CLASS} id={headId}>
        <span className="ytloop-brand">{title}</span>
        {actions}
        <button
          className="ytloop-icon-btn ytloop-minimize"
          title={t.windows.minimize(name)}
          aria-label={t.windows.minimize(name)}
          onClick={() => {
            setWindowMode(id, "minimized");
          }}
          dangerouslySetInnerHTML={MINIMIZE_ICON}
        />
        {closable ? (
          <button
            className="ytloop-icon-btn"
            title={t.windows.close(name)}
            aria-label={t.windows.close(name)}
            onClick={() => {
              closeWindow(id);
            }}
            dangerouslySetInnerHTML={CLOSE_ICON}
          />
        ) : null}
      </header>
      {typeof children === "function" ? children(present) : children}
    </div>
  );
}
