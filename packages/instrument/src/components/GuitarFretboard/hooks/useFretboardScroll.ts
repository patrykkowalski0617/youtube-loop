import { useEffect, type RefObject } from "react";

import { useMediaQuery } from "#hooks";
import type { SegmentRange } from "#types";

export const useFretboardScroll = (
  containerRef: RefObject<HTMLDivElement | null>,
  range: SegmentRange,
) => {
  const isMobile = useMediaQuery("(max-width: 767px)");

  useEffect(() => {
    const container = containerRef.current;
    if (!container || isMobile) return;

    const timer = setTimeout(() => {
      if (range.start === 0) {
        container.scrollTo({ left: 0 });
        return;
      }

      const lowestCell = container.querySelector(
        `[data-fret="${range.start}"]`,
      ) as HTMLElement;
      const highestCell = container.querySelector(
        `[data-fret="${range.end}"]`,
      ) as HTMLElement;

      if (lowestCell && highestCell) {
        const containerRect = container.getBoundingClientRect();
        const lowestRect = lowestCell.getBoundingClientRect();
        const highestRect = highestCell.getBoundingClientRect();

        const scrollMargin = 20;

        const isLowestVisible =
          lowestRect.left >= containerRect.left + scrollMargin;
        const isHighestVisible =
          highestRect.right <= containerRect.right - scrollMargin;

        if (isLowestVisible && isHighestVisible) return;

        let targetScrollLeft = container.scrollLeft;

        if (!isLowestVisible) {
          targetScrollLeft =
            container.scrollLeft +
            (lowestRect.left - containerRect.left) -
            scrollMargin;
        } else if (!isHighestVisible) {
          targetScrollLeft =
            container.scrollLeft +
            (highestRect.right - containerRect.right) +
            scrollMargin;
        }

        container.scrollTo({ left: targetScrollLeft });
      }
    }, 0);

    return () => clearTimeout(timer);
  }, [containerRef, range, isMobile]);
};
