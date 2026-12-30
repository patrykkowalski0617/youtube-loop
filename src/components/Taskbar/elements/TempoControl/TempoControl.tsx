import { usePlayerStore, useTranslation } from "@/hooks";
import { activateExtension } from "@/player";
import { raiseWindow } from "@/store";
import { TEMPO_BUTTON_ID, TEMPO_FLYOUT_ID, tempoLabel } from "../../helpers";

export function TempoControl({ open, onToggle }: { open: boolean; onToggle: () => void }) {
  const t = useTranslation();
  const settings = usePlayerStore((s) => s.settings);
  const playing = usePlayerStore((s) => s.playing);
  const currentSpeed = usePlayerStore((s) => s.currentSpeed);
  return (
    <button
      id={TEMPO_BUTTON_ID}
      className="ytloop-task ytloop-tempo-button"
      title={t.panel.tempo}
      aria-label={t.panel.tempo}
      aria-expanded={open}
      aria-controls={TEMPO_FLYOUT_ID}
      onClick={() => {
        activateExtension();
        raiseWindow("tempo");
        onToggle();
      }}
    >
      {tempoLabel(settings, playing, currentSpeed)}
    </button>
  );
}
