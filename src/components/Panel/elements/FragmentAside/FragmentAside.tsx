import { useEffect } from "react";

import { finishNote } from "@/components/NoteEditor";
import { SelectionDock } from "@/components/SelectionDock";
import { WindowFrame } from "@/components/WindowFrame";
import { isDraftFragment } from "@/core";
import { usePlayerStore, useShownFragments, useTranslation, useWindowShown } from "@/hooks";
import { panelIds } from "../../helpers";
import { DraftRow } from "../DraftRow";
import { FragmentRow } from "../FragmentRow";

const DOCK_CLASS = "ytloop-aside-dock";

export function FragmentAside() {
  const t = useTranslation();
  const fragments = usePlayerStore((s) => s.settings.fragments);
  const shown = useShownFragments();
  const open = useWindowShown("fragments");
  useEffect(
    () => () => {
      finishNote(true, "list");
    },
    [],
  );
  return (
    <WindowFrame
      id="fragments"
      elementId={panelIds.fragAside}
      shown={open}
      title={
        <>
          {t.fragments.heading}
          <span id={panelIds.fragCount} className="ytloop-aside-count">
            {fragments.length}
          </span>
        </>
      }
    >
      <ul id={panelIds.fragList} className="ytloop-fragment-list">
        {shown.length ? (
          shown.map((fragment) =>
            isDraftFragment(fragment) ? (
              <DraftRow key={`${fragment.start}-${fragment.end}`} fragment={fragment} />
            ) : (
              <FragmentRow key={fragment.id} fragment={fragment} />
            ),
          )
        ) : (
          <li className="ytloop-empty">{t.fragments.empty}</li>
        )}
      </ul>
      <div id={panelIds.fragDock} className="ytloop-aside-dock-slot">
        <SelectionDock className={DOCK_CLASS} />
      </div>
    </WindowFrame>
  );
}
