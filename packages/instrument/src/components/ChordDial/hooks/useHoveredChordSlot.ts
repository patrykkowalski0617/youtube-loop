import { useChordDial } from "./useChordDial";

export const useHoveredChordSlot = () =>
  useChordDial((s) => (s.isModeDragging ? null : s.hoveredChordSlot));
