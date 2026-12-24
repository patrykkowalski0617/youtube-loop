import { type Choice } from "@/components/Segmented";
import { CHART_RANGES } from "@/core";
import { usePlayerStore, useTranslation } from "@/hooks";
import { undoLastRecord } from "@/player";
import { type StatsScope, updateDrawer, useDrawerStore } from "@/store";
import { Segmented } from "../Segmented";

import { LibraryStats } from "./elements/LibraryStats";
import { VideoStats } from "./elements/VideoStats";

const pickScope = (scope: StatsScope): void => {
  updateDrawer({ scope });
};

const pickRange = (range: number): void => {
  updateDrawer({ range });
};

export function StatsTab() {
  const t = useTranslation();
  const scope = useDrawerStore((s) => s.scope);
  const range = useDrawerStore((s) => s.range);
  const canUndo = usePlayerStore((s) => s.statsUndo != null);
  const scopes: Choice<StatsScope>[] = [
    { value: "video", label: t.practice.scopeVideo },
    { value: "all", label: t.practice.scopeAll },
  ];
  const ranges: Choice<number>[] = CHART_RANGES.map((days) => ({
    value: days,
    label: t.practice.range(days),
    title: t.practice.rangeTitle(days),
  }));
  return (
    <>
      <div className="ytloop-tab-controls">
        <Segmented choices={scopes} current={scope} onPick={pickScope} />
        <Segmented choices={ranges} current={range} onPick={pickRange} />
      </div>
      {scope === "video" ? <VideoStats range={range} /> : <LibraryStats range={range} />}
      {canUndo ? (
        <button
          className="ytloop-undo-record"
          title={t.practice.undoRepTitle}
          onClick={undoLastRecord}
        >
          {t.practice.undoRep}
        </button>
      ) : null}
    </>
  );
}
