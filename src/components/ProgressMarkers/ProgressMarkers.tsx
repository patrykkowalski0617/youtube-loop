import { type CSSProperties } from "react";
import { createPortal } from "react-dom";

import { markerLayout, type MarkerSpan } from "@/core";
import { useHostNode, usePlayerStore, useWatchPage } from "@/hooks";
import { isLooping } from "@/player";
import { PROGRESS_BAR_SELECTOR } from "@/youtube";

import "./ProgressMarkers.css";

const LAYER_ID = "ytloop-markers";
const HIDDEN: CSSProperties = { display: "none" };
const SHOWN: CSSProperties = { display: "block" };

const at = (left: number | null): CSSProperties =>
  left == null ? HIDDEN : { display: "block", left: `${left}%` };

const spanning = (span: MarkerSpan | null): CSSProperties =>
  span ? { display: "block", left: `${span.left}%`, width: `${span.width}%` } : HIDDEN;

export function ProgressMarkers() {
  const watching = useWatchPage();
  const bar = useHostNode(PROGRESS_BAR_SELECTOR);
  const looping = usePlayerStore(isLooping);
  const start = usePlayerStore((s) => s.settings.start);
  const end = usePlayerStore((s) => s.settings.end);
  const duration = usePlayerStore((s) => s.duration);
  if (!watching || !bar) return null;
  const layout = duration == null ? null : markerLayout(start, end, duration);
  return createPortal(
    <div id={LAYER_ID} style={looping ? SHOWN : HIDDEN}>
      <div className="ytloop-marker ytloop-marker-start" style={at(layout?.start ?? null)} />
      <div className="ytloop-marker ytloop-marker-end" style={at(layout?.end ?? null)} />
      <div className="ytloop-range" style={spanning(layout?.range ?? null)} />
    </div>,
    bar,
  );
}
