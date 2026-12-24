import { formatTimePrecise, parseTime, TIME_SCRUB_STEP } from "@/core";
import { useFlash, usePlayerStore, useTranslation } from "@/hooks";
import { saveCurrent, setEnd, setEndFromVideo, setStart, setStartFromVideo } from "@/player";
import { revealPlayerControls } from "@/youtube";
import { panelFieldValues, panelIds, type ScrubbableOptions } from "../../helpers";
import { Mark } from "../Mark";

const ADD_CLASS = "ytloop-lap";
const ADDED_CLASS = `${ADD_CLASS} is-added`;
const ADDED_FLASH_MS = 1200;

const timeScrub = (commit: (value: number) => void): ScrubbableOptions => ({
  step: TIME_SCRUB_STEP,
  range: { min: 0 },
  read: (text) => parseTime(text) ?? 0,
  format: formatTimePrecise,
  commit,
  onScrub: revealPlayerControls,
});

const START_SCRUB = timeScrub(setStart);
const END_SCRUB = timeScrub(setEnd);

const commitStart = (text: string): void => {
  setStart(parseTime(text));
};

const commitEnd = (text: string): void => {
  setEnd(parseTime(text));
};

export function Stopwatch() {
  const t = useTranslation();
  const settings = usePlayerStore((s) => s.settings);
  const global = usePlayerStore((s) => s.global);
  const [added, flashAdded] = useFlash(ADDED_FLASH_MS);
  const values = panelFieldValues(settings, global);
  const add = (): void => {
    saveCurrent();
    flashAdded();
  };
  return (
    <section className="ytloop-section ytloop-stopwatch">
      <div className="ytloop-marks">
        <Mark
          edge="start"
          label={t.panel.start}
          inputId={panelIds.start}
          buttonId={panelIds.setStart}
          value={values.start}
          commit={commitStart}
          scrub={START_SCRUB}
          onNow={setStartFromVideo}
        />
        <Mark
          edge="end"
          label={t.panel.end}
          inputId={panelIds.end}
          buttonId={panelIds.setEnd}
          value={values.end}
          commit={commitEnd}
          scrub={END_SCRUB}
          onNow={setEndFromVideo}
        />
      </div>
      <button
        id={panelIds.fragAdd}
        className={added ? ADDED_CLASS : ADD_CLASS}
        title={t.fragments.addTitle}
        aria-label={t.fragments.addTitle}
        onClick={add}
      >
        {t.fragments.add}
      </button>
    </section>
  );
}
