import { type toggleTargetNote } from "@patryk/instrument/theory";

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
): BoardEditing | null {
  const state = preview ? null : point?.state;
  if (!point || !state) return null;
  const save = (next: FretboardState | null): void => {
    if (next) setPointState(point.id, next);
  };
  return {
    onNoteToggle: ({ pitchClass }, action) => {
      if (pitchClass !== null) save(withNoteToggled(state, pitchClass, action));
    },
    onTargetToggle: ({ sharpNoteName }) => {
      if (sharpNoteName) save(withTargetToggled(state, sharpNoteName));
    },
  };
}
