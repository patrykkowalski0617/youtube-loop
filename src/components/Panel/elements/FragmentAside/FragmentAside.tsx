import { useEffect, useRef } from "react";

import { finishNote } from "@/components/NoteEditor";
import { SelectionDock } from "@/components/SelectionDock";
import { WindowFrame } from "@/components/WindowFrame";
import { TitleNote } from "@/components/WindowHead";
import { isDraftFragment } from "@/core";
import { usePlayerStore, useShownFragments, useTranslation, useWindowShown } from "@/hooks";
import { usePanelStore } from "@/store";
import { panelIds } from "../../helpers";
import { usePanelFlash } from "../../hooks";
import { DraftRow } from "../DraftRow";
import { FragmentRow } from "../FragmentRow";
import { ListToggle } from "../ListToggle";
import { Stopwatch } from "../Stopwatch";

const DOCK_CLASS = "ytloop-aside-dock";

export function FragmentAside() {
  const t = useTranslation();
  const fragments = usePlayerStore((s) => s.settings.fragments);
  const shown = useShownFragments();
  const open = useWindowShown("fragments");
  const listOpen = usePlayerStore((s) => s.global.fragmentListOpen);
  const flashes = usePanelStore((s) => s.flashes);
  const ref = useRef<HTMLDivElement>(null);
  usePanelFlash(ref, flashes);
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
      headId={panelIds.drag}
      windowRef={ref}
      title={
        <>
          {t.fragments.heading}
          <TitleNote id={panelIds.fragCount}>{fragments.length}</TitleNote>
        </>
      }
    >
      <Stopwatch />
      <ListToggle listId={panelIds.fragList} />
      <ul id={panelIds.fragList} className="ytloop-fragment-list ytloop-scroll" hidden={!listOpen}>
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
