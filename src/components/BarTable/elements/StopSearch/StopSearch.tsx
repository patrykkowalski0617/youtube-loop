import { useTranslation } from "@/hooks";
import { stopSearch } from "@/player";

export function StopSearch() {
  const t = useTranslation();
  return (
    <button type="button" className="ytloop-icon-btn ytloop-bars-push" onClick={stopSearch}>
      {t.bars.stopSearch}
    </button>
  );
}
