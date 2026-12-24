import { BarList, type BarRow } from "@/components/BarList";
import { StatSection } from "@/components/StatSection";
import { type Bucket, type StatsReport } from "@/core";
import { useTranslation } from "@/hooks";
import { durationText } from "@/i18n";

export const bucketRows = (buckets: Bucket[], format: (value: number) => string): BarRow[] =>
  buckets.map((bucket) => ({
    label: bucket.label,
    value: format(bucket.value),
    share: bucket.share,
  }));

export function PracticeBars({ report }: { report: StatsReport }) {
  const t = useTranslation();
  const hours = report.hourBuckets.filter((bucket) => bucket.value > 0);
  return (
    <>
      {report.tempoBuckets.length ? (
        <StatSection heading={t.stats.tempoHistogram.label} hint={t.stats.tempoHistogram.hint}>
          <BarList
            rows={bucketRows(report.tempoBuckets, (value) => t.stats.repsShort(Math.round(value)))}
          />
        </StatSection>
      ) : null}
      {hours.length ? (
        <StatSection heading={t.stats.hours.label} hint={t.stats.hours.hint}>
          <BarList
            rows={hours.map((bucket) => ({
              label: t.stats.hourLabel(bucket.label),
              value: durationText(bucket.value),
              share: bucket.share,
            }))}
          />
        </StatSection>
      ) : null}
    </>
  );
}
