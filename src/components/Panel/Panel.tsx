import { createPortal } from "react-dom";

import { usePanelStore } from "@/store";

import { PanelFrame } from "./elements/PanelFrame";

import "./Panel.css";

export function Panel() {
  const mounted = usePanelStore((s) => s.mounted);
  if (!mounted) return null;
  return createPortal(<PanelFrame />, document.body);
}
