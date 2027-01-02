import { useWindowsStore } from "@/store";

import { FragmentAside } from "./elements/FragmentAside";

export function LoopControls() {
  const mounted = useWindowsStore((s) => s.mounted);
  return mounted ? <FragmentAside /> : null;
}
