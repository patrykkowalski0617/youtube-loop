import { useRef } from "react";

import { useLanguage, usePlayerStore } from "@/hooks";
import { atSpeedTarget } from "@/player";
import { usePanelStore } from "@/store";
import { PANEL_ID } from "@/ui";
import {
  useBurst,
  useClassToggle,
  useFragmentListBridge,
  usePanelDrag,
  usePanelFlash,
  usePanelPosition,
} from "../../hooks";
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
  const startDrag = usePanelDrag(ref);
  useClassToggle(ref, MAXED_CLASS, atTarget);
  useBurst(ref, atTarget);
  usePanelFlash(ref, flashes);
  usePanelPosition(ref, visible);
  useFragmentListBridge(ref, language);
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
