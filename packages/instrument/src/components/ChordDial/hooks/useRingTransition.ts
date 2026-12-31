import { useCallback } from "react";

export function useRingTransition(
  innerRingRef: React.RefObject<HTMLDivElement | null>,
) {
  const applyTransition = useCallback(
    (duration: string) => {
      if (!innerRingRef.current) return;
      innerRingRef.current.style.transition = `transform ${duration} ease-out`;
      innerRingRef.current
        .querySelectorAll(".text-container-inner")
        .forEach(
          (el) =>
            ((el as HTMLElement).style.transition =
              `transform ${duration} ease-out`),
        );
    },
    [innerRingRef],
  );

  const clearTransition = useCallback(() => {
    if (!innerRingRef.current) return;
    innerRingRef.current.style.transition = "none";
    innerRingRef.current
      .querySelectorAll(".text-container-inner")
      .forEach((el) => ((el as HTMLElement).style.transition = "none"));
  }, [innerRingRef]);

  return { applyTransition, clearTransition };
}
