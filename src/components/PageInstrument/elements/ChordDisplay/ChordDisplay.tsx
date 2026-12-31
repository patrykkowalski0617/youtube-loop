import { useLayoutEffect, useRef } from "react";

import { displayOf } from "@/components/PackageSurface";
import { ADD_POINT_SVG } from "@/components/ui";
import { registerPickerAnchor } from "@/components/WindowFrame";
import { useLanguage, usePlayerStore, usePointInForce, useTranslation } from "@/hooks";
import { addPointAndPick, togglePickerFor } from "@/player";
import { type PickerKind, usePickerStore } from "@/store";

const NOTHING = "—";
const ADD_ICON = { __html: ADD_POINT_SVG };

export function ChordDisplay({ top }: { top: number }) {
  const t = useTranslation();
  const language = useLanguage();
  const ready = usePlayerStore((s) => s.duration !== null);
  const { point } = usePointInForce();
  const preview = usePickerStore((s) => s.preview);
  const opened = usePickerStore((s) => (s.open?.pointId === point?.id ? s.open?.kind : null));
  const text = displayOf(preview ?? point?.state ?? null);
  const modeName = { ionian: t.display.major, aeolian: t.display.minor };
  const key =
    text &&
    `${text.root} ${text.mode === "ionian" || text.mode === "aeolian" ? modeName[text.mode] : text.modeName}`;
  const pick = (kind: PickerKind) => () => {
    if (point) togglePickerFor(kind, point.id);
    else addPointAndPick();
  };
  const press = (kind: PickerKind) => pick(text ? kind : "chord");
  const dockRef = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => registerPickerAnchor(dockRef.current), []);
  return (
    <div ref={dockRef} className="ytloop-chord-dock" lang={language} style={{ top }}>
      <div className="ytloop-display ytloop-tint" data-role={text?.role}>
        <button
          className="ytloop-display-chord"
          title={t.display.pickChord}
          aria-expanded={opened === "chord"}
          disabled={!ready}
          onClick={press("chord")}
        >
          <span className="ytloop-display-key">{key ?? t.display.key}</span>
          <span className="ytloop-display-name">
            <b>{text?.chord ?? NOTHING}</b>
            {text?.numeral ? <i>{text.numeral}</i> : null}
          </span>
        </button>
        <button
          className="ytloop-display-shape"
          title={t.display.pickShape}
          aria-expanded={opened === "shape"}
          disabled={!ready}
          onClick={press("shape")}
        >
          {text?.customShape ? t.display.customShape : (text?.shape ?? t.display.shape)}
        </button>
        <button
          id="ytloop-point-add"
          className="ytloop-display-add"
          title={t.fretboard.addPointTitle}
          aria-label={t.fretboard.addPointTitle}
          disabled={!ready}
          onClick={addPointAndPick}
          dangerouslySetInnerHTML={ADD_ICON}
        />
      </div>
    </div>
  );
}
