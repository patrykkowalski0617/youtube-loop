import { DIAL_SVG, FRAGMENTS_SVG, FRETBOARD_SVG, PIANO_SVG, TEMPO_SVG } from "@/components/ui";
import { type DOCKED_IDS } from "@/core";
import { usePlayerStore, useTranslation } from "@/hooks";
import { toggleWindow } from "@/player";
import { usePanelStore } from "@/store";

type DockedId = (typeof DOCKED_IDS)[number];

const ICONS: Record<DockedId, { __html: string }> = {
  fragments: { __html: FRAGMENTS_SVG },
  fretboard: { __html: FRETBOARD_SVG },
  piano: { __html: PIANO_SVG },
  chord: { __html: DIAL_SVG },
  tempo: { __html: TEMPO_SVG },
};

export function TaskbarItem({ id, label }: { id: DockedId; label?: string }) {
  const t = useTranslation();
  const active = usePanelStore((s) => s.visible);
  const mode = usePlayerStore((s) => s.global.windows[id].mode);
  const state = active ? mode : "closed";
  const name = t.windows.names[id];
  return (
    <button
      className="ytloop-task"
      data-task={id}
      data-state={state}
      aria-pressed={state === "open"}
      title={name}
      onClick={() => {
        toggleWindow(id);
      }}
    >
      <span aria-hidden="true" dangerouslySetInnerHTML={ICONS[id]} />
      <span className="ytloop-task-label">{label ?? name}</span>
    </button>
  );
}
