import { useTranslation } from "@/hooks";
import { FRAGMENT_ASIDE_ID, FRAGMENT_COUNT_ID, FRAGMENT_DOCK_ID, FRAGMENT_LIST_ID } from "@/ui";

export function FragmentAside() {
  const t = useTranslation();
  return (
    <aside id={FRAGMENT_ASIDE_ID} className="ytloop-section ytloop-aside">
      <div className="ytloop-aside-head">
        <span className="ytloop-aside-title">
          {t.fragments.heading}
          <span id={FRAGMENT_COUNT_ID} className="ytloop-aside-count" />
        </span>
      </div>
      <ul id={FRAGMENT_LIST_ID} className="ytloop-fragment-list" />
      <div id={FRAGMENT_DOCK_ID} className="ytloop-aside-dock-slot" />
    </aside>
  );
}
