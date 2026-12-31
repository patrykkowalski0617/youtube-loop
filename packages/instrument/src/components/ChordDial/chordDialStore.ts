import { createStore } from "zustand/vanilla";

import type { DiatonicMode } from "#utils";

interface ChordDialValues {
  innerRotation: number;
  innerRingShift: number;
  showsBorrowedChords: boolean;
  hoveredChordSlot: number | null;
  isModeDragging: boolean;
  chipAngles: Record<number, number>;
  outerLabels: Record<number, string>;
  farLabels: Record<number, string>;
  handleDragStart: ((e: React.MouseEvent | React.TouchEvent) => void) | null;
  handleInnerNoteClick: ((index: number) => void) | null;
  handleOuterNodeClick: ((idx: number, isBorrowed: boolean) => void) | null;
  handleButtonClick: (() => void) | null;
  handleModeSelect: ((mode: DiatonicMode) => void) | null;
}

interface ChordDialActions {
  setInnerRotation: (v: number) => void;
  setInnerRingShift: (v: number) => void;
  setShowsBorrowedChords: (v: boolean) => void;
  setHoveredChordSlot: (v: number | null) => void;
  setIsModeDragging: (v: boolean) => void;
  setChipAngles: (v: Record<number, number>) => void;
  setOuterLabels: (v: Record<number, string>) => void;
  setFarLabels: (v: Record<number, string>) => void;
}

export type ChordDialState = ChordDialValues & ChordDialActions;

const initialState: ChordDialValues = {
  innerRotation: 0,
  innerRingShift: 0,
  showsBorrowedChords: false,
  hoveredChordSlot: null,
  isModeDragging: false,
  chipAngles: {},
  outerLabels: {},
  farLabels: {},
  handleDragStart: null,
  handleInnerNoteClick: null,
  handleOuterNodeClick: null,
  handleButtonClick: null,
  handleModeSelect: null,
};

export const createChordDialStore = () =>
  createStore<ChordDialState>((set) => ({
    ...initialState,
    setInnerRotation: (innerRotation) => set({ innerRotation }),
    setInnerRingShift: (innerRingShift) => set({ innerRingShift }),
    setShowsBorrowedChords: (showsBorrowedChords) =>
      set({ showsBorrowedChords }),
    setHoveredChordSlot: (hoveredChordSlot) => set({ hoveredChordSlot }),
    setIsModeDragging: (isModeDragging) => set({ isModeDragging }),
    setChipAngles: (chipAngles) => set({ chipAngles }),
    setOuterLabels: (outerLabels) => set({ outerLabels }),
    setFarLabels: (farLabels) => set({ farLabels }),
  }));

export type ChordDialStore = ReturnType<typeof createChordDialStore>;
