import { Segmented } from "@/components/Segmented";
import { BEAT_DIVISIONS, beatsPerBar, beatsPerMinute } from "@/core";
import { usePlayerStore, useTranslation } from "@/hooks";
import {
  doubleBeats,
  findBeats,
  halveBeats,
  nudgeBeats,
  removeGrid,
  setBeatDivision,
  setBeatsPerBar,
  setClicking,
  startBarHere,
  tapBeat,
} from "@/player";

import { beatStatus } from "./helpers";

const KEY_CLASS = "ytloop-icon-btn ytloop-beat-key";
const WIDE_KEY_CLASS = `${KEY_CLASS} ytloop-beat-wide`;
const BAR_LENGTHS = [2, 3, 4] as const;
const QUARTERS_IN_WHOLE = 4;

interface KeyProps {
  label: string;
  title: string;
  disabled: boolean;
  onPress: () => void;
  wide?: boolean;
}

function Key({ label, title, disabled, onPress, wide }: KeyProps) {
  return (
    <button
      type="button"
      className={wide ? WIDE_KEY_CLASS : KEY_CLASS}
      title={title}
      aria-label={title}
      disabled={disabled}
      onClick={onPress}
    >
      {label}
    </button>
  );
}

export function BeatPanel() {
  const t = useTranslation();
  const grid = usePlayerStore((s) => s.settings.grid);
  const task = usePlayerStore((s) => s.beatTask);
  const tapCount = usePlayerStore((s) => s.tapCount);
  const clicking = usePlayerStore((s) => s.clicking);
  const ready = usePlayerStore((s) => s.duration !== null);
  const playing = usePlayerStore((s) => s.playing);
  const division = usePlayerStore((s) => s.global.beatDivision);
  const busy = task.kind === "working";
  const noGrid = grid === null || busy;
  const tempo = grid ? beatsPerMinute(grid) : null;
  const barLengths = BAR_LENGTHS.map((value) => ({ value, label: String(value) }));
  const divisions = BEAT_DIVISIONS.map((value) => ({
    value,
    label: `1/${value * QUARTERS_IN_WHOLE}`,
  }));
  return (
    <section className="ytloop-beat">
      <output className="ytloop-beat-readout">{beatStatus(t, task, tapCount, tempo)}</output>
      <Key
        wide
        label={grid ? t.beat.findAgain : t.beat.find}
        title={t.beat.findTitle}
        disabled={!ready || busy}
        onPress={() => void findBeats()}
      />
      <Key
        label={t.beat.tap}
        title={t.beat.tapTitle}
        disabled={!ready || busy || !playing}
        onPress={tapBeat}
      />
      <button
        type="button"
        className="ytloop-lamp-key"
        title={t.beat.clickTitle}
        aria-pressed={clicking}
        disabled={noGrid}
        onClick={() => {
          setClicking(!clicking);
        }}
      >
        <span className="ytloop-lamp-legend">{t.beat.click}</span>
      </button>
      <Key label={t.beat.half} title={t.beat.halfTitle} disabled={noGrid} onPress={halveBeats} />
      <Key
        label={t.beat.double}
        title={t.beat.doubleTitle}
        disabled={noGrid}
        onPress={doubleBeats}
      />
      <Key
        label={t.beat.earlier}
        title={t.beat.earlierTitle}
        disabled={noGrid}
        onPress={() => {
          nudgeBeats(-1);
        }}
      />
      <Key
        label={t.beat.later}
        title={t.beat.laterTitle}
        disabled={noGrid}
        onPress={() => {
          nudgeBeats(1);
        }}
      />
      <Key
        wide
        label={t.beat.barHere}
        title={t.beat.barHereTitle}
        disabled={noGrid}
        onPress={startBarHere}
      />
      <fieldset className="ytloop-beat-bars" disabled={noGrid} aria-label={t.beat.perBar}>
        <Segmented
          choices={barLengths}
          current={grid ? beatsPerBar(grid) : 0}
          onPick={setBeatsPerBar}
        />
      </fieldset>
      <span className="ytloop-beat-legend ytloop-beat-wide">{t.beat.snapTo}</span>
      <fieldset className="ytloop-beat-bars" disabled={noGrid} aria-label={t.beat.snapTo}>
        <Segmented choices={divisions} current={division} onPick={setBeatDivision} />
      </fieldset>
      <Key
        wide
        label={t.beat.remove}
        title={t.beat.remove}
        disabled={noGrid}
        onPress={removeGrid}
      />
      <p className="ytloop-beat-hint">{t.beat.hint}</p>
    </section>
  );
}
