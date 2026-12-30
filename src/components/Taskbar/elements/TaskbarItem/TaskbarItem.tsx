import { CHORD_SVG, FRAGMENTS_SVG, FRETBOARD_SVG, PIANO_SVG, SHAPE_SVG } from "@/components/ui";
import { type WindowId } from "@/core";
import { usePlayerStore, useTranslation } from "@/hooks";
import { toggleWindow } from "@/player";
import { usePanelStore } from "@/store";

const ICONS: Record<WindowId, { __html: string }> = {
  fragments: { __html: FRAGMENTS_SVG },
  fretboard: { __html: FRETBOARD_SVG },
  piano: { __html: PIANO_SVG },
  chord: { __html: CHORD_SVG },
  shape: { __html: SHAPE_SVG },
};

export function TaskbarItem({ id }: { id: WindowId }) {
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
      <span className="ytloop-task-label">{name}</span>
    </button>
  );
}
