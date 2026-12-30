import { beginDrag, boxOf, type Grab, isDragHandle, placeAt, viewportBox } from "@/components/ui";
import { fromPanelSpot } from "@/core";
import { persistWindowSpot, playerState, setFretboardSpot } from "@/player";

export const FRETBOARD_ID = "ytloop-fretboard";
export const FRETBOARD_HEAD_ID = "ytloop-fretboard-head";

export const isFretboardHandle = (target: EventTarget | null): boolean =>
  isDragHandle(target, `#${FRETBOARD_HEAD_ID}`);

export const beginFretboardDrag = (node: HTMLElement, grab: Grab): (() => void) =>
  beginDrag(node, grab, {
    onMove: (point, spot) => {
      placeAt(node, point);
      setFretboardSpot(spot);
    },
    onDrop: persistWindowSpot,
  });

export function settleFretboard(node: HTMLElement): void {
  const { fretboardX, fretboardY } = playerState().global;
  if (fretboardX == null || fretboardY == null) return;
  placeAt(node, fromPanelSpot({ x: fretboardX, y: fretboardY }, boxOf(node), viewportBox()));
}
