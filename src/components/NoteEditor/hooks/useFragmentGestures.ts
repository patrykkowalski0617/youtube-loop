import { type MouseEvent } from "react";

import { type Fragment } from "@/core";
import { useTranslation } from "@/hooks";
import { loadFragment } from "@/player";
import { type NoteSurface, startEditing, toggleSelected } from "@/store";

interface FragmentGestures {
  title: string;
  onClick: (e: MouseEvent) => void;
  onContextMenu: (e: MouseEvent) => void;
  onDoubleClick: (e: MouseEvent) => void;
}

const swallow = (e: MouseEvent): void => {
  e.preventDefault();
  e.stopPropagation();
};

export function useFragmentGestures(
  fragment: Fragment,
  surface: NoteSurface,
  selected: boolean,
): FragmentGestures {
  const t = useTranslation();
  const noteTitle = fragment.comment ? t.fragments.editNoteOnBar : t.fragments.addNoteOnBar;
  const selectTitle = selected ? t.fragments.deselectOnBar : t.fragments.selectOnBar;
  return {
    title: `${noteTitle} · ${selectTitle}`,
    onClick: (e) => {
      swallow(e);
      loadFragment(fragment);
    },
    onContextMenu: (e) => {
      swallow(e);
      toggleSelected(fragment.id);
    },
    onDoubleClick: (e) => {
      swallow(e);
      startEditing(fragment.id, fragment.comment, surface);
    },
  };
}
