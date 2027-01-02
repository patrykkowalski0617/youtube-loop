import { type RefObject, useEffect, useLayoutEffect, useRef } from "react";

import { _4 } from "#data";
import { useMediaQuery } from "#hooks";
import { numberOfFrets } from "../constants";
import { applySpacers, measureFrets } from "../helpers/fretGeometry";
import type { FretboardRangeView } from "../types";

import type { FretboardEventsApi } from "./useFretboardEvents";

const LOCKED_SNAP_BACK_MS = 3000;

const clamp = (value: number, min: number, max: number) =>
  Math.min(Math.max(value, min), Math.max(min, max));

export const useFretboardCenteredRange = (
  scrollRef: RefObject<HTMLDivElement | null>,
  { asked: intent, shown: range, rangeLocked }: FretboardRangeView,
  { onRangeChange, onMaxSpanChange }: FretboardEventsApi,
) => {
  const isMobile = useMediaQuery("(max-width: 767px)");

  const intentRef = useRef(intent);
  const rangeRef = useRef(range);
  const rangeLockedRef = useRef(rangeLocked);
  useLayoutEffect(() => {
    intentRef.current = intent;
    rangeRef.current = range;
    rangeLockedRef.current = rangeLocked;
  });

  const isProgrammaticRef = useRef(false);
  const skipCenterRef = useRef(false);
  const rafRef = useRef<number | null>(null);
  const snapTimerRef = useRef<number | null>(null);

  const centerScroll = (container: HTMLElement) => {
    const geometry = measureFrets(container);
    if (!geometry) return;
    const { start, end } = rangeRef.current;
    const midFret = (start + end - 1) / 2;
    const targetCenterX = geometry.fret0Center + midFret * geometry.stride;
    const left = targetCenterX - container.clientWidth / 2;

    const prev = container.scrollLeft;
    isProgrammaticRef.current = true;
    container.scrollLeft = left;

    if (container.scrollLeft === prev) isProgrammaticRef.current = false;
  };

  useEffect(() => {
    const container = scrollRef.current;
    if (!container) return;

    if (!isMobile) {
      onMaxSpanChange(null);
      return;
    }

    const apply = () => {
      const geometry = measureFrets(container);
      if (!geometry) return;

      const fit = Math.max(_4, Math.floor(container.clientWidth / geometry.stride));
      onMaxSpanChange(fit);

      const current = intentRef.current;
      if (current.end - current.start > fit) {
        onRangeChange({ start: current.start, end: current.start + fit }, "fit");
        return;
      }
      const span = rangeRef.current;
      applySpacers(container, span.end - span.start);
      centerScroll(container);
    };

    apply();
    const raf = requestAnimationFrame(apply);

    window.addEventListener("resize", apply);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", apply);
    };
  }, [isMobile, scrollRef, onMaxSpanChange, onRangeChange]);

  useEffect(() => {
    const container = scrollRef.current;
    if (!container || !isMobile) return;

    const onScroll = () => {
      if (rafRef.current != null) return;
      rafRef.current = requestAnimationFrame(() => {
        rafRef.current = null;
        if (isProgrammaticRef.current) {
          isProgrammaticRef.current = false;
          return;
        }

        if (rangeLockedRef.current) {
          if (snapTimerRef.current != null) clearTimeout(snapTimerRef.current);
          snapTimerRef.current = window.setTimeout(() => {
            centerScroll(container);
          }, LOCKED_SNAP_BACK_MS);
          return;
        }

        const geometry = measureFrets(container);
        if (!geometry) return;

        const viewportCenterX = container.scrollLeft + container.clientWidth / 2;
        const midFret = (viewportCenterX - geometry.fret0Center) / geometry.stride;

        const { start: prevStart, end: prevEnd } = intentRef.current;
        const span = prevEnd - prevStart;
        const start = clamp(Math.round(midFret - (span - 1) / 2), 0, numberOfFrets - span);
        const end = start + span;

        if (start !== prevStart || end !== prevEnd) {
          skipCenterRef.current = true;
          onRangeChange({ start, end }, "user");
        }
      });
    };

    container.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      container.removeEventListener("scroll", onScroll);
      if (rafRef.current != null) cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
      if (snapTimerRef.current != null) clearTimeout(snapTimerRef.current);
      snapTimerRef.current = null;
    };
  }, [isMobile, scrollRef, onRangeChange]);

  useEffect(() => {
    const container = scrollRef.current;
    if (!container || !isMobile) return;
    if (skipCenterRef.current) {
      skipCenterRef.current = false;
      return;
    }
    const raf = requestAnimationFrame(() => {
      applySpacers(container, range.end - range.start);
      centerScroll(container);
    });
    return () => {
      cancelAnimationFrame(raf);
    };
  }, [isMobile, range, scrollRef]);

  const span = range.end - range.start;
  useEffect(() => {
    const container = scrollRef.current;
    if (!container || !isMobile) return;
    applySpacers(container, span);
  }, [isMobile, span, scrollRef]);
};
