import { SEGMENTED_CLASS, SEGMENTED_OPTION_CLASS } from "@/components/Segmented";
import {
  parseDecimal,
  SPEED_MAX,
  SPEED_MIN,
  SPEED_MODES,
  SPEED_SCRUB_STEP,
  type SpeedMode,
  speedModeOf,
  TAIL_MIN,
  TAIL_SCRUB_STEP,
} from "@/core";
import { usePlayerStore, useTranslation } from "@/hooks";
import { tempoText } from "@/i18n";
import {
  setConstSpeed,
  setSpeedMode,
  setSpeedStart,
  setSpeedStep,
  setSpeedTarget,
  setTail,
} from "@/player";
import { MODE_RADIO_NAME, modeRadioId, panelFieldValues, panelIds } from "../../helpers";
import { NumberField, type NumberFieldSpec } from "../NumberField";

interface DecimalRange {
  step: number;
  min: number;
  max?: number;
}

const decimalField = (apply: (value: number) => void, range: DecimalRange): NumberFieldSpec => ({
  commit: (text) => {
    apply(parseDecimal(text));
  },
  scrub: {
    step: range.step,
    range: range.max != null ? { min: range.min, max: range.max } : { min: range.min },
    read: (text) => parseDecimal(text) || 0,
    format: String,
    commit: apply,
  },
});

const TAB_MODES: SpeedMode[] = SPEED_MODES.filter((option) => option !== "off");

const SPEED_RANGE: DecimalRange = { step: SPEED_SCRUB_STEP, min: SPEED_MIN, max: SPEED_MAX };

const FIELDS = {
  constSpeed: decimalField(setConstSpeed, SPEED_RANGE),
  speedStart: decimalField(setSpeedStart, SPEED_RANGE),
  speedTarget: decimalField(setSpeedTarget, SPEED_RANGE),
  speedStep: decimalField(setSpeedStep, {
    step: SPEED_SCRUB_STEP,
    min: SPEED_SCRUB_STEP,
    max: SPEED_MAX,
  }),
  tail: decimalField(setTail, { step: TAIL_SCRUB_STEP, min: TAIL_MIN }),
};

export function Tempo() {
  const t = useTranslation();
  const settings = usePlayerStore((s) => s.settings);
  const global = usePlayerStore((s) => s.global);
  const playing = usePlayerStore((s) => s.playing);
  const currentSpeed = usePlayerStore((s) => s.currentSpeed);
  const mode = speedModeOf(settings);
  const liveSpeed = mode === "ramp" && playing ? tempoText(currentSpeed) : null;
  const values = panelFieldValues(settings, global);
  const tab: SpeedMode = mode === "ramp" ? "ramp" : "fixed";
  const fullSpeed = mode === "off";
  return (
    <section className="ytloop-tempo">
      <div className={SEGMENTED_CLASS}>
        {TAB_MODES.map((option) => (
          <label key={option} className={SEGMENTED_OPTION_CLASS}>
            <input
              type="radio"
              name={MODE_RADIO_NAME}
              id={modeRadioId(option)}
              value={option}
              checked={tab === option}
              onChange={() => {
                setSpeedMode(option);
              }}
            />
            <span>{t.panel.speedMode[option]}</span>
            {option === "ramp" && liveSpeed != null ? (
              <span className="ytloop-ramp-live">{liveSpeed}</span>
            ) : null}
          </label>
        ))}
      </div>
      <div className="ytloop-fields">
        <div className="ytloop-mode-group" id={panelIds.constFields} hidden={tab !== "fixed"}>
          <NumberField
            id={panelIds.constSpeed}
            label={t.panel.speed}
            value={values.constSpeed}
            spec={FIELDS.constSpeed}
          />
        </div>
        <div className="ytloop-mode-group" id={panelIds.speedFields} hidden={tab !== "ramp"}>
          <NumberField
            id={panelIds.speedStart}
            label={t.panel.startSpeed}
            value={values.speedStart}
            spec={FIELDS.speedStart}
          />
          <NumberField
            id={panelIds.speedTarget}
            label={t.panel.targetSpeed}
            value={values.speedTarget}
            spec={FIELDS.speedTarget}
          />
          <NumberField
            id={panelIds.speedStep}
            label={t.panel.step}
            value={values.speedStep}
            spec={FIELDS.speedStep}
          />
        </div>
        <NumberField
          id={panelIds.tail}
          label={t.panel.gap}
          value={values.tail}
          spec={FIELDS.tail}
        />
        {tab === "fixed" ? (
          <button
            id={panelIds.fullSpeed}
            type="button"
            className="ytloop-lamp-key"
            aria-pressed={fullSpeed}
            onClick={() => {
              setSpeedMode(fullSpeed ? "fixed" : "off");
            }}
          >
            <span className="ytloop-lamp" aria-hidden="true" />
            <span className="ytloop-lamp-legend">{t.panel.speedMode.off}</span>
          </button>
        ) : null}
      </div>
    </section>
  );
}
