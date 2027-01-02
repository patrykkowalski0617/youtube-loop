import { roleOf, shortChordName, type songKeyAt } from "@/components/PackageSurface";
import { EDIT_SVG } from "@/components/ui";
import { type ChordBar, formatTime, isCorrected, joinClasses } from "@/core";
import { useTranslation } from "@/hooks";
import { type Renamed } from "../../hooks";

const CELL_CLASS = "ytloop-bar-cell";
const NAME_CLASS = "ytloop-bar-chord";
const HELD_CLASS = "is-held";
const RENAMED_CLASS = "is-renamed";
const SPLIT_CLASS = "is-split";
const CROWDED_CLASS = "is-crowded";
const CURRENT_CLASS = "current";
const OWN_CLASS = "is-own";
const START_CLASS = "is-start";
const LONG_CLASS = "is-long";
const LONG_NAME_LETTERS = 5;

type SongKey = ReturnType<typeof songKeyAt>;

export type BarMark = "picked" | "marked";

interface BarCellProps {
  songKey: SongKey;
  bar: ChordBar;
  current: boolean;
  mark: BarMark | null;
  start: boolean;
  renamed: Renamed | null;
  onPress: (bar: ChordBar) => void;
  onFix: ((bar: ChordBar) => void) | null;
}

export function BarCell({
  songKey,
  bar,
  current,
  mark,
  start,
  renamed,
  onPress,
  onFix,
}: BarCellProps) {
  const t = useTranslation();
  const names = bar.chords.map(({ state }) => shortChordName(state, songKey)).join(" ");
  const title = [
    t.bars.bar(bar.index + 1, formatTime(bar.start), names),
    bar.chords.some(isCorrected) && t.bars.corrected,
    renamed && t.bars.similar,
  ]
    .filter(Boolean)
    .join(". ");
  const cell = (
    <button
      type="button"
      className={joinClasses(
        CELL_CLASS,
        bar.held && HELD_CLASS,
        names.length >= LONG_NAME_LETTERS && LONG_CLASS,
        renamed !== null && RENAMED_CLASS,
        renamed === null && bar.chords.length === 2 && SPLIT_CLASS,
        renamed === null && bar.chords.length > 2 && CROWDED_CLASS,
        current && CURRENT_CLASS,
        mark !== null && `is-${mark}`,
        start && START_CLASS,
      )}
      title={title}
      aria-label={title}
      aria-current={current}
      onClick={() => {
        onPress(bar);
      }}
    >
      {renamed === null ? (
        bar.chords.map((point) => (
          <span
            key={point.id}
            className={joinClasses(NAME_CLASS, isCorrected(point) && OWN_CLASS)}
            data-role={roleOf(point.state)}
          >
            {shortChordName(point.state, songKey)}
          </span>
        ))
      ) : (
        <>
          <del>{renamed.before}</del>
          <ins>{renamed.after}</ins>
        </>
      )}
    </button>
  );
  const fix = t.bars.fixBar(bar.index + 1);
  return (
    <span className="ytloop-bar-slot">
      {cell}
      {onFix ? (
        <button
          type="button"
          className="ytloop-bar-fix"
          title={fix}
          aria-label={fix}
          onClick={() => {
            onFix(bar);
          }}
          dangerouslySetInnerHTML={{ __html: EDIT_SVG }}
        />
      ) : null}
    </span>
  );
}
