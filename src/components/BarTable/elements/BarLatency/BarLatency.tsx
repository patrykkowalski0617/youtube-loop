import { ScrubField } from "@/components/LoopControls/elements/ScrubField";
import { CHORD_LATENCY_LIMIT_MS, CHORD_LATENCY_STEP_MS, parseDecimal } from "@/core";
import { usePlayerStore, useTranslation } from "@/hooks";
import { setChordLatency } from "@/player";

const LATENCY_ID = "ytloop-chord-latency";

const signed = (ms: number): string => (ms > 0 ? `+${ms}` : String(ms));

const SCRUB = {
  step: CHORD_LATENCY_STEP_MS,
  range: { min: -CHORD_LATENCY_LIMIT_MS, max: CHORD_LATENCY_LIMIT_MS },
  read: (text: string) => parseDecimal(text) || 0,
  format: signed,
  commit: setChordLatency,
};

const commitText = (text: string): void => {
  setChordLatency(parseDecimal(text));
};

export function BarLatency() {
  const t = useTranslation();
  const latency = usePlayerStore((s) => s.global.chordLatency);
  return (
    <>
      <label htmlFor={LATENCY_ID} title={t.bars.latencyTitle}>
        {t.bars.latency}
      </label>
      <div className="ytloop-field ytloop-bars-latency">
        <ScrubField
          id={LATENCY_ID}
          value={signed(latency)}
          label={t.bars.latencyTitle}
          commit={commitText}
          scrub={SCRUB}
        />
      </div>
      <span>{t.bars.latencyUnit}</span>
    </>
  );
}
