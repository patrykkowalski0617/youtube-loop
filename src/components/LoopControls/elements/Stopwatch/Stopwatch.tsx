import { PLUS_SVG, SAVE_SVG } from "@/components/ui";
import { formatTimePrecise, isMarkedSegment, parseTime, TIME_SCRUB_STEP } from "@/core";
import { useFlash, usePlayerStore, useTranslation } from "@/hooks";
import {
  advanceSegment,
  saveCurrent,
  setEnd,
  setEndFromVideo,
  setStart,
  setStartFromVideo,
} from "@/player";
import { revealPlayerControls } from "@/youtube";
import { loopControlIds, loopFieldValues, type ScrubbableOptions } from "../../helpers";
import { Mark } from "../Mark";

const ADD_CLASS = "ytloop-lap";
const SAVE_ICON = { __html: SAVE_SVG };
const ADVANCE_ICON = { __html: PLUS_SVG };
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
  const values = loopFieldValues(settings, global);
  const ready = usePlayerStore((s) => s.duration !== null);
  const add = (): void => {
    saveCurrent();
    flashAdded();
  };
  return (
    <section className="ytloop-stopwatch">
      <div className="ytloop-marks">
        <Mark
          edge="start"
          label={t.panel.start}
          inputId={loopControlIds.start}
          buttonId={loopControlIds.setStart}
          value={values.start}
          commit={commitStart}
          scrub={START_SCRUB}
          onNow={setStartFromVideo}
        />
        <Mark
          edge="end"
          label={t.panel.end}
          inputId={loopControlIds.end}
          buttonId={loopControlIds.setEnd}
          value={values.end}
          commit={commitEnd}
          scrub={END_SCRUB}
          onNow={setEndFromVideo}
        />
      </div>
      <button
        id={loopControlIds.advance}
        className="ytloop-advance"
        title={t.panel.advanceTitle}
        aria-label={t.panel.advanceTitle}
        disabled={!ready}
        onClick={advanceSegment}
        dangerouslySetInnerHTML={ADVANCE_ICON}
      />
      <button
        id={loopControlIds.fragAdd}
        className={added ? ADDED_CLASS : ADD_CLASS}
        title={t.fragments.addTitle}
        aria-label={t.fragments.addTitle}
        disabled={!isMarkedSegment(settings.start, settings.end)}
        onClick={add}
        dangerouslySetInnerHTML={SAVE_ICON}
      />
    </section>
  );
}
