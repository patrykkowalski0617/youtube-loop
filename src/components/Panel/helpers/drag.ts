import { beginDrag, type Grab, isDragHandle as isHandleWithin } from "@/components/ui";
import { persistWindowSpot, setPanelSpot } from "@/player";

import { panelIds } from "./panelIds";
import { placePanel } from "./position";

const HANDLE_SELECTOR = `#${panelIds.drag}, #${panelIds.fragAside}`;

export const isDragHandle = (target: EventTarget | null): boolean =>
  isHandleWithin(target, HANDLE_SELECTOR);

export const beginPanelDrag = (panel: HTMLElement, grab: Grab): (() => void) =>
  beginDrag(panel, grab, {
    onMove: (point, spot) => {
      placePanel(panel, point.left, point.top);
      setPanelSpot(spot);
    },
    onDrop: persistWindowSpot,
  });
