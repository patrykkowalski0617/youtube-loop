import { type MouseEvent } from "react";

import { type Fragment } from "@/core";
import { useLoopedGroup, useTranslation } from "@/hooks";
import { type NoteSurface, startEditing } from "@/store";
import { loadAlone, rightClickTitle, selectUpTo, toggleAlone } from "../helpers";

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

export function useFragmentGestures(fragment: Fragment, surface: NoteSurface): FragmentGestures {
  const t = useTranslation();
  const noteTitle = fragment.comment ? t.fragments.editNoteOnBar : t.fragments.addNoteOnBar;
  const group = useLoopedGroup();
  const rightTitle = rightClickTitle(t, group, fragment.id);
  return {
    title: rightTitle ? `${noteTitle} · ${rightTitle}` : noteTitle,
    onClick: (e) => {
      swallow(e);
      if (e.detail <= 1) toggleAlone(fragment);
    },
    onContextMenu: (e) => {
      swallow(e);
      selectUpTo(fragment);
    },
    onDoubleClick: (e) => {
      swallow(e);
      loadAlone(fragment);
      startEditing(fragment.id, fragment.comment, surface);
    },
  };
}
