import { BeatPanel } from "@/components/BeatPanel";
import { WindowFrame } from "@/components/WindowFrame";
import { useTranslation, useWindowShown } from "@/hooks";

const BEAT_FLYOUT_ID = "ytloop-beat-window";

export function BeatFlyout() {
  const t = useTranslation();
  const shown = useWindowShown("beat");
  return (
    <WindowFrame id="beat" elementId={BEAT_FLYOUT_ID} shown={shown} title={t.windows.names.beat}>
      <BeatPanel />
    </WindowFrame>
  );
}
