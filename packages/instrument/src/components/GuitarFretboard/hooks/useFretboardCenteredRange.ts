import { useEffect, useLayoutEffect, useRef, type RefObject } from "react";

import { _4 } from "#data";
import { useMediaQuery } from "#hooks";

import { numberOfFrets } from "../constants";
import type { FretboardRangeView } from "../types";
import type { FretboardEventsApi } from "./useFretboardEvents";

interface Geometry {
  fret0Center: number;
  stride: number;
}

const clamp = (value: number, min: number, max: number) =>
  Math.min(Math.max(value, min), Math.max(min, max));

const measure = (container: HTMLElement): Geometry | null => {
  const c0 = container.querySelector<HTMLElement>('[data-fret="0"]');
  const c1 = container.querySelector<HTMLElement>('[data-fret="1"]');
  if (!c0 || !c1) return null;

  const containerRect = container.getBoundingClientRect();
  const r0 = c0.getBoundingClientRect();
  const r1 = c1.getBoundingClientRect();
  const stride = r1.left - r0.left;
  if (stride <= 0) return null;

  const fret0Center =
    r0.left - containerRect.left + container.scrollLeft + r0.width / 2;
  return { fret0Center, stride };
};

const applySpacers = (container: HTMLElement, span: number) => {
  const content = container.querySelector<HTMLElement>("[data-fb-content]");
  const lead = container.querySelector<HTMLElement>(
    '[data-fb-spacer="leading"]',
  );
  const trail = container.querySelector<HTMLElement>(
    '[data-fb-spacer="trailing"]',
  );
  const first = container.querySelector<HTMLElement>('[data-fret="0"]');
  const last = container.querySelector<HTMLElement>(
    `[data-fret="${numberOfFrets - 1}"]`,
  );
  if (!content || !lead || !trail || !first || !last) return;

  const contentRect = content.getBoundingClientRect();
  const firstRect = first.getBoundingClientRect();
  const lastRect = last.getBoundingClientRect();

  const firstCenter = firstRect.left + firstRect.width / 2 - contentRect.left;
  const lastCenter = lastRect.left + lastRect.width / 2 - contentRect.left;
  const stride = (lastCenter - firstCenter) / (numberOfFrets - 1);

  const half = container.clientWidth / 2;
  const midOffset = ((span - 1) / 2) * stride;
  const lowMid = firstCenter + midOffset;
  const highMid = lastCenter - midOffset;

  lead.style.flexBasis = `${Math.max(0, half - lowMid)}px`;
  trail.style.flexBasis = `${Math.max(0, half - (contentRect.width - highMid))}px`;
};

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
    const geometry = measure(container);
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
      const geometry = measure(container);
      if (!geometry) return;

      const fit = Math.max(
        _4,
        Math.floor(container.clientWidth / geometry.stride),
      );
      onMaxSpanChange(fit);

      const current = intentRef.current;
      if (current.end - current.start > fit) {
        onRangeChange(
          { start: current.start, end: current.start + fit },
          "fit",
        );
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
          }, 3000);
          return;
        }

        const geometry = measure(container);
        if (!geometry) return;

        const viewportCenterX =
          container.scrollLeft + container.clientWidth / 2;
        const midFret =
          (viewportCenterX - geometry.fret0Center) / geometry.stride;

        const { start: prevStart, end: prevEnd } = intentRef.current;
        const span = prevEnd - prevStart;
        const start = clamp(
          Math.round(midFret - (span - 1) / 2),
          0,
          numberOfFrets - span,
        );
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
    return () => cancelAnimationFrame(raf);
  }, [isMobile, range, scrollRef]);

  const span = range.end - range.start;
  useEffect(() => {
    const container = scrollRef.current;
    if (!container || !isMobile) return;
    applySpacers(container, span);
  }, [isMobile, span, scrollRef]);
};
