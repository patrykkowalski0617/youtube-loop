import { useTranslation } from "@/hooks";
import { type ChordFix } from "../../hooks";

export function BarFixQuestion({ fix }: { fix: ChordFix }) {
  const t = useTranslation();
  return (
    <>
      <output className="ytloop-bars-question ytloop-bars-push">
        {t.bars.alsoRepeats(fix.repeats.length)}
      </output>
      <button type="button" className="ytloop-icon-btn" onClick={fix.refuse}>
        {t.bars.no}
      </button>
      <button type="button" className="ytloop-icon-btn" onClick={fix.applyToRepeats}>
        {t.bars.yes}
      </button>
    </>
  );
}
