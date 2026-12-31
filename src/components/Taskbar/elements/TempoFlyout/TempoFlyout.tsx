import { type CSSProperties, useRef } from "react";

import { Tempo } from "@/components/Panel";
import { useWindowPlacement, WINDOW_HEAD_CLASS } from "@/components/WindowFrame";
import { usePresence, useTranslation } from "@/hooks";
import { raiseWindow, useWindowStackStore } from "@/store";
import { TEMPO_FLYOUT_ID } from "../../helpers";

export function TempoFlyout({ open }: { open: boolean }) {
  const t = useTranslation();
  const depth = useWindowStackStore((s) => s.order.indexOf("tempo"));
  const ref = useRef<HTMLDivElement>(null);
  const startDrag = useWindowPlacement("tempo", ref, open);
  const { present, phase, rest } = usePresence(open);
  return (
    <div
      ref={ref}
      id={TEMPO_FLYOUT_ID}
      className="ytloop-window ytloop-flyout"
      hidden={!present}
      data-motion
      data-phase={phase}
      style={{ "--ytloop-stack": depth } as CSSProperties}
      onMouseDown={startDrag}
      onPointerDownCapture={() => {
        raiseWindow("tempo");
      }}
      onAnimationEnd={(event) => {
        if (event.target === event.currentTarget) rest();
      }}
    >
      <header className={WINDOW_HEAD_CLASS}>
        <span className="ytloop-brand">{t.panel.tempo}</span>
      </header>
      <Tempo />
    </div>
  );
}
