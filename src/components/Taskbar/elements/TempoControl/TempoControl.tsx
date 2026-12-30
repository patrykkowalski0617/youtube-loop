import { type KeyboardEvent, useCallback, useMemo, useRef, useState } from "react";

import { Tempo } from "@/components/Panel";
import { useOutsidePointerDown, usePlayerStore, useTranslation } from "@/hooks";
import { activateExtension } from "@/player";
import { TEMPO_BUTTON_ID, TEMPO_FLYOUT_ID, tempoLabel } from "../../helpers";

const CLOSE_KEY = "Escape";

export function TempoControl() {
  const t = useTranslation();
  const settings = usePlayerStore((s) => s.settings);
  const playing = usePlayerStore((s) => s.playing);
  const currentSpeed = usePlayerStore((s) => s.currentSpeed);
  const [open, setOpen] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const flyoutRef = useRef<HTMLDivElement>(null);
  const inside = useMemo(() => [buttonRef, flyoutRef], []);
  const close = useCallback(() => {
    setOpen(false);
  }, []);
  useOutsidePointerDown(inside, close);
  const closeOnEscape = (e: KeyboardEvent): void => {
    if (e.key === CLOSE_KEY) close();
  };
  return (
    <>
      <button
        ref={buttonRef}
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
      <div
        ref={flyoutRef}
        id={TEMPO_FLYOUT_ID}
        className="ytloop-window ytloop-flyout"
        hidden={!open}
        onKeyDown={closeOnEscape}
      >
        <Tempo />
      </div>
    </>
  );
}
