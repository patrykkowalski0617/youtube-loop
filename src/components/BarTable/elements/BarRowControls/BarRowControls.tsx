import { Segmented } from "@/components/Segmented";
import { ROW_LENGTHS, type RowLength } from "@/core";
import { useTranslation } from "@/hooks";
import { type SearchAgain } from "../../hooks";
import { AgainButton } from "../AgainButton";

const KEY_CLASS = "ytloop-icon-btn";

interface BarRowControlsProps {
  length: RowLength;
  picking: boolean;
  canConfirm: boolean;
  onLength: (length: RowLength) => void;
  onPicking: (picking: boolean) => void;
  onConfirm: () => void;
  again: SearchAgain;
  onAgain: () => void;
}

export function BarRowControls(props: BarRowControlsProps) {
  const { length, picking, canConfirm, onLength, onPicking, onConfirm, again, onAgain } = props;
  const t = useTranslation();
  const lengths = ROW_LENGTHS.map((value) =>
    value === "auto"
      ? { value, label: t.bars.auto, title: t.bars.autoTitle }
      : { value, label: String(value), title: t.bars.perRow(value) },
  );
  if (picking)
    return (
      <>
        <output className="ytloop-bars-question ytloop-bars-push">{t.bars.pickHint}</output>
        <button
          type="button"
          className={KEY_CLASS}
          onClick={() => {
            onPicking(false);
          }}
        >
          {t.bars.cancelStart}
        </button>
        <button type="button" className={KEY_CLASS} disabled={!canConfirm} onClick={onConfirm}>
          {t.bars.confirmStart}
        </button>
      </>
    );
  return (
    <>
      <Segmented
        className="ytloop-bars-push"
        choices={lengths}
        current={length}
        onPick={onLength}
      />
      <button
        type="button"
        className={KEY_CLASS}
        title={t.bars.pickStartTitle}
        onClick={() => {
          onPicking(true);
        }}
      >
        {t.bars.pickStart}
      </button>
      <AgainButton outdated={again.outdated} asking={again.asking} onPress={onAgain} />
    </>
  );
}
