import { tonicNameOf, useSongCentre } from "@/components/PackageSurface";
import { usePlayerStore, useTranslation } from "@/hooks";

export function KeyReadout() {
  const t = useTranslation();
  const centre = useSongCentre();
  const searching = usePlayerStore((s) => s.beatTask.kind === "working");
  if (!centre || searching) return null;
  return (
    <output className="ytloop-key-readout" title={t.keys.title}>
      {t.keys.named(tonicNameOf(centre), centre.mode)}
    </output>
  );
}
