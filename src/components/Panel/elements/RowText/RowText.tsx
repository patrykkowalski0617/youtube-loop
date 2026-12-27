import { formatTimePrecise, type Fragment } from "@/core";
import { useTranslation } from "@/hooks";

interface RowTextProps {
  fragment: Fragment;
  note: string;
}

export function RowText({ fragment, note }: RowTextProps) {
  const t = useTranslation();
  return (
    <>
      <span className="ytloop-fragment-range">
        {t.fragments.range(formatTimePrecise(fragment.start), formatTimePrecise(fragment.end))}
      </span>
      <span className="ytloop-fragment-note">{note}</span>
    </>
  );
}
