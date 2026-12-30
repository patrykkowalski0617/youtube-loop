import { FRETBOARD_SVG } from "@/components/ui";
import { usePlayerStore, useTranslation } from "@/hooks";
import { setFretboardShown } from "@/player";

const ICON = { __html: FRETBOARD_SVG };

export function FretboardToggle() {
  const t = useTranslation();
  const shown = usePlayerStore((s) => s.global.fretboardShown);
  const label = shown ? t.fretboard.hide : t.fretboard.show;
  return (
    <button
      className="ytloop-icon-btn ytloop-fretboard-toggle"
      title={label}
      aria-label={label}
      aria-pressed={shown}
      onClick={() => {
        setFretboardShown(!shown);
      }}
      dangerouslySetInnerHTML={ICON}
    />
  );
}
