import { usePlayerStore } from "@/hooks";

import { ExpandKey } from "./elements/ExpandKey";
import { OpenTaskbar } from "./elements/OpenTaskbar";

export function Taskbar() {
  const collapsed = usePlayerStore((s) => s.global.collapsed);
  return collapsed ? <ExpandKey /> : <OpenTaskbar />;
}
