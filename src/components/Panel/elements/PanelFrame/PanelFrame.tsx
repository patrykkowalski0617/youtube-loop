import { useRef } from "react";

import { useDragHandle, useLanguage, usePlayerStore, useSettledPosition } from "@/hooks";
import { atSpeedTarget } from "@/player";
import { usePanelStore } from "@/store";
import { beginPanelDrag, isDragHandle, PANEL_ID, settlePanel } from "../../helpers";
import { useBurst, useClassToggle, usePanelFlash } from "../../hooks";
import { FragmentAside } from "../FragmentAside";
import { PanelHead } from "../PanelHead";
import { Stopwatch } from "../Stopwatch";
import { Tempo } from "../Tempo";
import { Transport } from "../Transport";

const MAXED_CLASS = "is-maxed";

export function PanelFrame() {
  const language = useLanguage();
  const visible = usePanelStore((s) => s.visible);
  const flashes = usePanelStore((s) => s.flashes);
  const atTarget = usePlayerStore(atSpeedTarget);
  const ref = useRef<HTMLDivElement>(null);
  const startDrag = useDragHandle(ref, isDragHandle, beginPanelDrag);
  useClassToggle(ref, MAXED_CLASS, atTarget);
  useBurst(ref, atTarget);
  usePanelFlash(ref, flashes);
  useSettledPosition(ref, visible, settlePanel);
  return (
    <div id={PANEL_ID} ref={ref} lang={language} hidden={!visible} onMouseDown={startDrag}>
      <PanelHead />
      <Stopwatch />
      <Tempo />
      <Transport />
      <FragmentAside />
    </div>
  );
}
