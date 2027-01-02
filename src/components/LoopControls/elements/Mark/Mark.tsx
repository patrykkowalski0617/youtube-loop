import { TIMER_SVG } from "@/components/ui";
import { useTranslation } from "@/hooks";
import { type ScrubbableOptions } from "../../helpers";
import { ScrubField } from "../ScrubField";

const READOUT_CLASS = "ytloop-readout";
const TIMER_ICON = { __html: TIMER_SVG };

interface MarkProps {
  edge: "start" | "end";
  label: string;
  inputId: string;
  buttonId: string;
  value: string;
  commit: (text: string) => void;
  scrub: ScrubbableOptions;
  onNow: () => void;
}

export function Mark({ edge, label, inputId, buttonId, value, commit, scrub, onNow }: MarkProps) {
  const t = useTranslation();
  return (
    <div className="ytloop-mark-field">
      <span className="ytloop-mark-label" aria-hidden="true">
        {label}
      </span>
      <div className={`ytloop-mark ytloop-mark-${edge}`}>
        <ScrubField
          id={inputId}
          className={READOUT_CLASS}
          placeholder={t.panel.timePlaceholder}
          label={label}
          value={value}
          commit={commit}
          scrub={scrub}
        />
        <button
          id={buttonId}
          className="ytloop-now"
          title={t.panel.setToCurrentTime(label)}
          aria-label={t.panel.setToCurrentTime(label)}
          onClick={onNow}
          dangerouslySetInnerHTML={TIMER_ICON}
        />
      </div>
    </div>
  );
}
