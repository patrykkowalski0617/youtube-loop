import { CHEVRON_SVG } from "@/components/ui";
import { usePlayerStore, useTranslation } from "@/hooks";
import { setFragmentListOpen } from "@/player";

const CHEVRON_ICON = { __html: CHEVRON_SVG };

export function ListToggle({ listId }: { listId: string }) {
  const t = useTranslation();
  const open = usePlayerStore((s) => s.global.fragmentListOpen);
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
