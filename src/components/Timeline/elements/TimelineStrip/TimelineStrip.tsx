import { useEffect, useLayoutEffect } from "react";
import { createPortal } from "react-dom";

import { finishNote } from "@/components/NoteEditor";
import { SelectionDock } from "@/components/SelectionDock";
import {
  assignLanes,
  earliestSelectedPercent,
  type Fragment,
  isDraftFragment,
  laneCount,
} from "@/core";
import { useLoopedGroup, useSurfaceNode } from "@/hooks";
import { useStripPosition } from "../../hooks";
import { BeatTicks } from "../BeatTicks";
import { DraftBar } from "../DraftBar";
import { HoverTime } from "../HoverTime";
import { PointMarkers } from "../PointMarkers";
import { TimelineBar } from "../TimelineBar";

const TIMELINE_ID = "ytloop-timeline";
const TIMELINE_SURFACE_ID = "ytloop-timeline-surface";
const DOCK_CLASS = "ytloop-timeline-dock";
const LANES_PROPERTY = "--ytloop-lanes";

interface TimelineStripProps {
  player: Element;
  duration: number;
  fragments: Fragment[];
  shown: Fragment[];
}

export function TimelineStrip({ player, duration, fragments, shown }: TimelineStripProps) {
  const strip = useSurfaceNode(player, TIMELINE_SURFACE_ID, TIMELINE_ID);
  const { ids: selected } = useLoopedGroup();
  const placements = assignLanes(shown);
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
      {placements.map((placement) => {
        const { id, start, end } = placement.fragment;
        const draft = isDraftFragment(placement.fragment);
        const Bar = draft ? DraftBar : TimelineBar;
        const key = draft ? `${id}-${start}-${end}` : id;
        return <Bar key={key} placement={placement} duration={duration} />;
      })}
      <BeatTicks duration={duration} />
      <PointMarkers duration={duration} strip={strip} />
      <SelectionDock className={DOCK_CLASS} style={dockStyle} />
      <HoverTime fragments={fragments} duration={duration} raised={selected.length > 0} />
    </>,
    strip,
  );
}
