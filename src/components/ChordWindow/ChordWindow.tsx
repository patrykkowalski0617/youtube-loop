import { type CSSProperties, lazy, Suspense, useRef } from "react";

import { GlassLens } from "@/components/GlassLens";
import { useDockArrangement, useWindowPlacement } from "@/components/WindowFrame";
import { LeaveButton } from "@/components/WindowHead";
import { useLanguage, usePlayerStore, usePresence, useTranslation, useWindowShown } from "@/hooks";
import { setWindowMode } from "@/player";
import { raiseWindow, useWindowStackStore } from "@/store";

const isDialFace = (): boolean => true;

const minimize = (): void => {
  setWindowMode("chord", "minimized");
};

const ChordFace = lazy(() =>
  import("./elements/ChordFace").then((m) => ({ default: m.ChordFace })),
);

export function ChordWindow() {
  const t = useTranslation();
  const language = useLanguage();
  const depth = useWindowStackStore((s) => s.order.indexOf("chord"));
  const shown = useWindowShown("chord");
  const playing = usePlayerStore((s) => s.playing);
  const ref = useRef<HTMLDivElement>(null);
  const startDrag = useWindowPlacement("chord", ref, shown, isDialFace);
  useDockArrangement("chord", ref, shown);
  const { present, phase, rest } = usePresence(shown);
  return (
    <div
      ref={ref}
      id="ytloop-chord"
      className="ytloop-chord-dial"
      lang={language}
      hidden={!present}
      data-motion
      data-phase={phase}
      data-playing={playing || undefined}
      onAnimationEnd={(event) => {
        if (event.target === event.currentTarget) rest();
      }}
      style={{ "--ytloop-stack": depth } as CSSProperties}
      onPointerDownCapture={() => {
        raiseWindow("chord");
      }}
    >
      {present ? (
        <>
          <GlassLens shape="disc" />
          <Suspense fallback={null}>
            <ChordFace onFaceGrab={startDrag} />
          </Suspense>
          <span className="ytloop-chord-dial-leave">
            <LeaveButton
              leave="minimize"
              leaveLabel={t.windows.minimize(t.windows.names.chord)}
              onLeave={minimize}
            />
          </span>
        </>
      ) : null}
    </div>
  );
}
