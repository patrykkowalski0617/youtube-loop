import { Tempo } from "@/components/LoopControls";
import { WindowFrame } from "@/components/WindowFrame";
import { useTranslation, useWindowShown } from "@/hooks";
import { TEMPO_FLYOUT_ID } from "../../helpers";

export function TempoFlyout() {
  const t = useTranslation();
  const shown = useWindowShown("tempo");
  return (
    <WindowFrame id="tempo" elementId={TEMPO_FLYOUT_ID} shown={shown} title={t.panel.tempo}>
      <Tempo />
    </WindowFrame>
  );
}
