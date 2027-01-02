import type { MouseEvent, TouchEvent } from "react";

import type { SharpNoteName } from "#data";
import type { GeneratedShape } from "../../hooks";

export interface FretboardCellProps {
  noteObject: GeneratedShape;
  isVisibleString: boolean;
  isInRange: boolean;
}

export interface FretboardCellDisplay {
  isShapeCell: boolean;
  isEnableCandidate: boolean;
  isPlaying: boolean;
  buildActive: boolean;
  sharpNoteName: SharpNoteName | null;
  noteChromatic: number | null;
  handleMouseEnter: () => void;
  handleMouseLeave: () => void;
}

export interface FretboardCellInteraction {
  handleClick: () => void;
  handleContextMenu: (event: MouseEvent) => void;
  handleTouchStart: (event: TouchEvent) => void;
  handleTouchMove: (event: TouchEvent) => void;
  handleTouchEnd: () => void;
  handleTouchCancel: () => void;
  isCellInteractive: boolean;
}
