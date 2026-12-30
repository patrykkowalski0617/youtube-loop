import { useState } from "react";

import { Tempo } from "@/components/Panel";
import { usePlayerStore, useTranslation } from "@/hooks";
import { activateExtension } from "@/player";
import { TEMPO_BUTTON_ID, TEMPO_FLYOUT_ID, tempoLabel } from "../../helpers";

export function TempoControl() {
  const t = useTranslation();
  const settings = usePlayerStore((s) => s.settings);
  const playing = usePlayerStore((s) => s.playing);
  const currentSpeed = usePlayerStore((s) => s.currentSpeed);
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        id={TEMPO_BUTTON_ID}
        className="ytloop-task ytloop-tempo-button"
        title={t.panel.tempo}
        aria-label={t.panel.tempo}
        aria-expanded={open}
        aria-controls={TEMPO_FLYOUT_ID}
        onClick={() => {
          activateExtension();
          setOpen(!open);
        }}
      >
        {tempoLabel(settings, playing, currentSpeed)}
      </button>
      <div id={TEMPO_FLYOUT_ID} className="ytloop-window ytloop-flyout" hidden={!open}>
        <Tempo />
      </div>
    </>
  );
}
