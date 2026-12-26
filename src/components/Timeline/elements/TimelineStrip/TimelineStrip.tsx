import { useEffect, useLayoutEffect } from "react";
import { createPortal } from "react-dom";

import { finishNote } from "@/components/NoteEditor";
import { SelectionDock } from "@/components/SelectionDock";
import { assignLanes, earliestSelectedPercent, type Fragment, laneCount } from "@/core";
import { useFragmentSelection } from "@/store";
import { useAppendedNode, useStripPosition } from "../../hooks";
import { TimelineBar } from "../TimelineBar";

const TIMELINE_ID = "ytloop-timeline";
const TIMELINE_SURFACE_ID = "ytloop-timeline-surface";
const DOCK_CLASS = "ytloop-timeline-dock";
const LANES_PROPERTY = "--ytloop-lanes";

interface TimelineStripProps {
  player: Element;
  duration: number;
  fragments: Fragment[];
}

export function TimelineStrip({ player, duration, fragments }: TimelineStripProps) {
  const strip = useAppendedNode(player, TIMELINE_SURFACE_ID, TIMELINE_ID);
  const selected = useFragmentSelection((s) => s.selected);
  const placements = assignLanes(fragments);
  const lanes = laneCount(placements);
  useLayoutEffect(() => {
    strip?.style.setProperty(LANES_PROPERTY, String(lanes));
  }, [strip, lanes]);
  useStripPosition(strip, player);
  useEffect(
    () => () => {
      finishNote(true, "timeline");
    },
    [],
  );
  if (!strip) return null;
  const dockStyle = selected.length
    ? { left: `${earliestSelectedPercent(fragments, selected, duration)}%` }
    : undefined;
  return createPortal(
    <>
      {placements.map((placement) => (
        <TimelineBar key={placement.fragment.id} placement={placement} duration={duration} />
      ))}
      <SelectionDock className={DOCK_CLASS} style={dockStyle} />
    </>,
    strip,
  );
}
