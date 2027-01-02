import { Segmented } from "@/components/Segmented";
import { StatSection } from "@/components/StatSection";
import { INSTRUMENT_IDS } from "@/core";
import { usePlayerStore, useTranslation } from "@/hooks";
import { toggleInstrument } from "@/player";

export function InstrumentsSetting() {
  const t = useTranslation();
  const instruments = usePlayerStore((s) => s.global.instruments);
  return (
    <StatSection heading={t.settings.instrumentsHeading} hint={t.settings.instrumentsHint}>
      <Segmented
        choices={INSTRUMENT_IDS.map((id) => ({
          value: id,
          label: t.settings.instrumentNames[id === "piano" ? "piano" : "fretboard"],
          disabled: instruments.length === 1 && instruments.includes(id),
        }))}
        current={instruments}
        onPick={toggleInstrument}
      />
    </StatSection>
  );
}
