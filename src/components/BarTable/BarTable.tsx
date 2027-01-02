import { type CSSProperties, useMemo, useRef, useState } from "react";

import { useSongCentres } from "@/components/PackageSurface";
import { barRows, type ChordBar, chordBars, LONGEST_ROW, type RowLength, tableGrid } from "@/core";
import { usePlayerStore, useTranslation } from "@/hooks";
import { goToTime, markRowStart } from "@/player";

import {
  BarFixPanel,
  BarFixQuestion,
  BarLatency,
  BarLine,
  type BarMark,
  BarRowControls,
  BarSearch,
  BarSearchNews,
  OutdatedNotice,
  StopSearch,
  TapeDeck,
} from "./elements";
import { searchNews } from "./helpers";
import { useChordFix, useCurrentBar, useRowInView, useSearchAgain, useTapeRun } from "./hooks";

const DEFAULT_ROW: RowLength = "auto";
const ROW_LENGTH_PROPERTY = "--ytloop-row-bars";
const NO_ROW = -1;

export function BarTable({ shown }: { shown: boolean }) {
  const t = useTranslation();
  const heardGrid = usePlayerStore((s) => s.settings.grid);
  const points = usePlayerStore((s) => s.settings.points);
  const grid = useMemo(() => tableGrid(heardGrid, points), [heardGrid, points]);
  const [length, setLength] = useState<RowLength>(DEFAULT_ROW);
  const [picking, setPicking] = useState(false);
  const [picked, setPicked] = useState<number | null>(null);
  const rowStarts = usePlayerStore((s) => s.rowStarts);
  const task = usePlayerStore((s) => s.beatTask);
  const tape = useTapeRun(task);
  const searching = task.kind === "working";
  const news = searchNews(t, task);
  const fix = useChordFix(grid, points);
  const again = useSearchAgain();
  const centres = useSongCentres(points);
  const list = useRef<HTMLDivElement>(null);
  const bars = useMemo(() => (grid ? chordBars(grid, points) : []), [grid, points]);
  const columns = length === "auto" ? LONGEST_ROW : length;
  const rows = useMemo(
    () => (grid ? barRows(grid, bars, length, rowStarts) : []),
    [grid, bars, length, rowStarts],
  );
  const current = useCurrentBar(bars, shown);
  const currentRow = rows.findIndex((row) => row.some((bar) => bar?.index === current));
  useRowInView(list, picking || fix.target !== null ? NO_ROW : currentRow);
  const press = (bar: ChordBar): void => {
    if (picking) {
      setPicked(bar.index);
      return;
    }
    if (fix.choosing) fix.edit(bar);
    else goToTime(bar.start);
  };
  const choosePicking = (next: boolean): void => {
    fix.close();
    setPicking(next);
    setPicked(null);
  };
  const markOf = ({ index }: ChordBar): BarMark | null => {
    if (index === picked || index === fix.target) return "picked";
    return fix.repeats.includes(index) ? "marked" : null;
  };
  const pickedTime = picked === null ? undefined : grid?.downbeats[picked];
  const isStart = (bar: ChordBar): boolean =>
    rowStarts.includes(grid?.downbeats[bar.index] ?? Number.NaN);
  const hasChords = bars.some(({ chords }) => chords.length > 0);
  return (
    <section
      className="ytloop-bars"
      style={{ [ROW_LENGTH_PROPERTY]: columns } as CSSProperties}
      aria-label={t.windows.names.bars}
    >
      <div className="ytloop-bars-bay">
        {hasChords ? (
          <div
            ref={list}
            className="ytloop-bars-list ytloop-scroll"
            inert={tape !== null || again.asking}
          >
            {rows.map((row, i) => (
              <BarLine
                key={i}
                centres={centres}
                row={row}
                current={current}
                markOf={markOf}
                isStart={isStart}
                renamed={fix.renamed}
                onPress={press}
                onFix={picking ? null : fix.toggle}
              />
            ))}
          </div>
        ) : (
          <div className="ytloop-bars-empty" inert={tape !== null}>
            <BarSearch />
          </div>
        )}
        {again.asking && !tape ? (
          <OutdatedNotice onFind={again.start} onClose={again.close} />
        ) : null}
        {tape ? (
          <TapeDeck
            fraction={tape.fraction}
            phase={tape.phase}
            label={t.bars.stages[tape.stage]}
            sign={t.bars.sign}
          />
        ) : null}
      </div>
      {fix.choosing && !tape ? <BarFixPanel fix={fix} /> : null}
      <div className="ytloop-bars-controls">
        <BarLatency />
        {fix.repeats.length ? <BarFixQuestion fix={fix} /> : null}
        {searching ? <StopSearch /> : null}
        {(hasChords || news !== null) && !fix.repeats.length && news !== null ? (
          <BarSearchNews news={news} failed={task.kind === "failed"} />
        ) : null}
        {hasChords && !searching && !fix.repeats.length && news === null ? (
          <BarRowControls
            length={length}
            picking={picking}
            canConfirm={pickedTime !== undefined}
            onLength={setLength}
            onPicking={choosePicking}
            onConfirm={() => {
              if (pickedTime !== undefined) markRowStart(pickedTime);
              choosePicking(false);
            }}
            again={again}
            onAgain={() => {
              fix.close();
              again.press();
            }}
          />
        ) : null}
      </div>
    </section>
  );
}
