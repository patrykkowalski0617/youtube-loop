import { usePanelStore } from "@/store";

import { FragmentAside } from "./elements/FragmentAside";
import { PanelFrame } from "./elements/PanelFrame";

export function Panel() {
  const mounted = usePanelStore((s) => s.mounted);
  if (!mounted) return null;
  return (
    <>
      <PanelFrame />
      <FragmentAside />
    </>
  );
}
