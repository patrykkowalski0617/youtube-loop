import { displayOf } from "@/components/PackageSurface";
import { usePointInForce, useTranslation } from "@/hooks";
import { togglePickerFor } from "@/player";
import { type PickerKind, usePickerStore } from "@/store";

const NOTHING = "—";

export function ChordDisplay() {
  const t = useTranslation();
  const { point } = usePointInForce();
  const preview = usePickerStore((s) => s.preview);
  const opened = usePickerStore((s) => (s.open?.pointId === point?.id ? s.open?.kind : null));
  const text = displayOf(preview ?? point?.state ?? null);
  const modeName = { ionian: t.display.major, aeolian: t.display.minor };
  const key =
    text &&
    `${text.root} ${text.mode === "ionian" || text.mode === "aeolian" ? modeName[text.mode] : text.modeName}`;
  const open = (kind: PickerKind) => () => {
    if (point) togglePickerFor(kind, point.id);
  };
  return (
    <div className="ytloop-display">
      <button
        className="ytloop-task ytloop-point-key ytloop-display-chord"
        title={t.display.pickChord}
        aria-expanded={opened === "chord"}
        disabled={!point}
        onClick={open("chord")}
      >
        <span className="ytloop-display-key">{key ?? t.display.key}</span>
        <span className="ytloop-display-lamp ytloop-lamp" data-role={text?.role}>
          <b>{text?.chord ?? NOTHING}</b>
          {text?.numeral ? <i>{text.numeral}</i> : null}
        </span>
      </button>
      <button
        className="ytloop-task ytloop-point-key ytloop-display-shape"
        title={t.display.pickShape}
        aria-expanded={opened === "shape"}
        disabled={!text}
        onClick={open("shape")}
      >
        {text?.shape ?? t.display.shape}
      </button>
    </div>
  );
}
