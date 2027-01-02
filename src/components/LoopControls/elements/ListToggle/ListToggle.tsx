import { CHEVRON_SVG } from "@/components/ui";
import { usePlayerStore, useTranslation } from "@/hooks";
import { setFragmentListOpen } from "@/player";

const CHEVRON_ICON = { __html: CHEVRON_SVG };

interface ListToggleProps {
  listId: string;
  empty: boolean;
}

export function ListToggle({ listId, empty }: ListToggleProps) {
  const t = useTranslation();
  const open = usePlayerStore((s) => s.global.fragmentListOpen);
  if (empty) {
    return (
      <p className="ytloop-list-toggle is-empty" title={t.fragments.emptyHint}>
        {t.fragments.empty}
      </p>
    );
  }
  return (
    <button
      className="ytloop-list-toggle"
      aria-expanded={open}
      aria-controls={listId}
      onClick={() => {
        setFragmentListOpen(!open);
      }}
    >
      <span>{t.fragments.list}</span>
      <span aria-hidden="true" dangerouslySetInnerHTML={CHEVRON_ICON} />
    </button>
  );
}
