import { usePanelStore } from "@/store";

import { FragmentAside } from "./elements/FragmentAside";

export function Panel() {
  const mounted = usePanelStore((s) => s.mounted);
  return mounted ? <FragmentAside /> : null;
}
