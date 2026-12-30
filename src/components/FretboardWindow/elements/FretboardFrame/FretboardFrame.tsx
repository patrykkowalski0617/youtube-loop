import { useRef } from "react";

import { CLOSE_SVG, PLUS_SVG } from "@/components/ui";
import {
  useDragHandle,
  useLanguage,
  usePlayerStore,
  useSettledPosition,
  useTranslation,
} from "@/hooks";
import { addPointAtCurrentTime, setFretboardShown } from "@/player";
import {
  beginFretboardDrag,
  FRETBOARD_HEAD_ID,
  FRETBOARD_ID,
  isFretboardHandle,
  settleFretboard,
} from "../../helpers";
import { PointSummary } from "../PointSummary";

const ADD_ICON = { __html: PLUS_SVG };
const CLOSE_ICON = { __html: CLOSE_SVG };

export function FretboardFrame() {
  const t = useTranslation();
  const language = useLanguage();
  const ready = usePlayerStore((s) => s.duration !== null);
  const ref = useRef<HTMLElement>(null);
  const startDrag = useDragHandle(ref, isFretboardHandle, beginFretboardDrag);
  useSettledPosition(ref, true, settleFretboard);
  return (
    <section
      id={FRETBOARD_ID}
      ref={ref}
      lang={language}
      aria-label={t.fretboard.title}
      onMouseDown={startDrag}
    >
      <header id={FRETBOARD_HEAD_ID} className="ytloop-fretboard-head">
        <h2 className="ytloop-fretboard-title">{t.fretboard.title}</h2>
        <button
          className="ytloop-fretboard-btn ytloop-fretboard-add"
          title={t.fretboard.addPointTitle}
          disabled={!ready}
          onClick={addPointAtCurrentTime}
        >
          <span aria-hidden="true" dangerouslySetInnerHTML={ADD_ICON} />
          {t.fretboard.addPoint}
        </button>
        <button
          className="ytloop-fretboard-btn ytloop-fretboard-close"
          title={t.fretboard.hide}
          aria-label={t.fretboard.hide}
          onClick={() => {
            setFretboardShown(false);
          }}
          dangerouslySetInnerHTML={CLOSE_ICON}
        />
      </header>
      <PointSummary />
    </section>
  );
}
