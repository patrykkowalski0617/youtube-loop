import { type TargetChoice, type toggleTargetNote } from "@patryk/instrument/theory";

import { withNoteToggled, withTargetToggled } from "@/components/PackageSurface";
import { type FretboardState, type FretPoint } from "@/core";
import { setPointState } from "@/player";

type NoteName = Parameters<typeof toggleTargetNote>[2];

export interface BoardEditing {
  onNoteToggle: (note: { pitchClass: number | null }, action: "enable" | "disable") => void;
  onTargetToggle: (note: { sharpNoteName: NoteName | null }) => void;
}

export function useBoardEditing(
  point: FretPoint | null,
  preview: FretboardState | null,
  framed: FretPoint | null,
  targets: TargetChoice,
): BoardEditing | null {
  const state = preview ? null : point?.state;
  if (!point || !state) return null;
  const save = (id: string, next: FretboardState | null): void => {
    if (next) setPointState(id, next);
  };
  return {
    onNoteToggle: ({ pitchClass }, action) => {
      if (pitchClass !== null) save(point.id, withNoteToggled(state, pitchClass, action));
    },
    onTargetToggle: ({ sharpNoteName }) => {
      if (sharpNoteName && framed?.state) {
        const shown = Array.isArray(targets) ? { targetNoteIndices: targets } : {};
        save(framed.id, withTargetToggled({ ...framed.state, ...shown }, sharpNoteName));
      }
    },
  };
}
