import { BarList } from "@/components/BarList";
import { StatSection } from "@/components/StatSection";
import { tile, TileGrid } from "@/components/TileGrid";
import { type GlobalReport } from "@/core";
import { useTranslation } from "@/hooks";
import { countText, durationText } from "@/i18n";
import { bucketRows } from "../PracticeBars";

export function LibrarySections({ global }: { global: GlobalReport }) {
  const t = useTranslation();
  return (
    <>
      <StatSection heading={t.stats.sectionLibrary}>
        <TileGrid
          tiles={[
            tile(t.stats.videos, countText(global.videos)),
            tile(t.stats.activeVideos, countText(global.activeVideos)),
          ]}
        />
      </StatSection>
      {global.top.length ? (
        <StatSection heading={t.stats.topVideos.label} hint={t.stats.topVideos.hint}>
          <BarList
            rows={global.top.map((row) => ({
              label: row.title,
              value: durationText(row.seconds),
              share: row.share,
              note: t.stats.repsCount(row.reps),
            }))}
          />
        </StatSection>
      ) : null}
      {global.tags.length ? (
        <StatSection heading={t.stats.tags.label} hint={t.stats.tags.hint}>
          <BarList rows={bucketRows(global.tags, durationText)} />
        </StatSection>
      ) : null}
    </>
  );
}
