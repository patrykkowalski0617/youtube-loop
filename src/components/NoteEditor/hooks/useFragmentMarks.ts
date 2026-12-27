import { type Fragment } from "@/core";
import { useLoopedGroup, usePlayerStore } from "@/hooks";
import { isCurrentRange } from "@/player";
import { isHovered, type NoteSurface, setHovered, useFragmentSelection } from "@/store";

export interface FragmentMarks {
  current: boolean;
  hovered: boolean;
  draft: string | null;
  editingHere: boolean;
}

interface HoverHandlers {
  onPointerEnter: () => void;
  onPointerLeave: () => void;
}

export function useFragmentMarks(
  fragment: Fragment,
  surface: NoteSurface,
): [FragmentMarks, HoverHandlers] {
  const { id } = fragment;
  const loaded = usePlayerStore((s) => isCurrentRange(s.settings, fragment));
  const current = useLoopedGroup().ids.includes(id) || loaded;
  const hovered = useFragmentSelection((s) => s.hovered === id);
  const draft = useFragmentSelection((s) => (s.editing?.id === id ? s.editing.draft : null));
  const editingHere = useFragmentSelection(
    (s) => s.editing?.id === id && s.editing.surface === surface,
  );
  const hover: HoverHandlers = {
    onPointerEnter: () => {
      setHovered(id);
    },
    onPointerLeave: () => {
      if (isHovered(id)) setHovered(null);
    },
  };
  return [{ current, hovered, draft, editingHere }, hover];
}
