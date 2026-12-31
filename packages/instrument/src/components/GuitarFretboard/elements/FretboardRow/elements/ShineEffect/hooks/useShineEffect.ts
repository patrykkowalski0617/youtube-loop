import { useEffect, useRef, type RefObject } from "react";

export function useShineEffect(
  isVisibleString: boolean,
  rowRef: RefObject<HTMLDivElement | null>,
) {
  const containerRef = useRef<HTMLDivElement | null>(null);

  const isShineEffectEnabled = true;

  useEffect(() => {
    if (!isShineEffectEnabled || !isVisibleString) return;

    const row = rowRef.current;
    const container = containerRef.current;
    if (!row || !container) return;

    const handleMouseEnter = (event: MouseEvent) => {
      const rect = row.getBoundingClientRect();
      const currentX = event.clientX;

      const entryX = currentX - rect.left;
      const entryXPercentage = (entryX / rect.width) * 100;

      const safeMargin = 60;
      const maxTravelLimit = 300;

      const distanceToLeftLimit = Math.max(0, entryX - safeMargin);
      const travelDistanceLeft = Math.min(maxTravelLimit, distanceToLeftLimit);

      const distanceToRightLimit = Math.max(
        0,
        rect.width - entryX - safeMargin,
      );
      const travelDistanceRight = Math.min(
        maxTravelLimit,
        distanceToRightLimit,
      );

      const glowParticleLeft = document.createElement("div");
      glowParticleLeft.className = "glow-particle";
      glowParticleLeft.style.left = `${entryXPercentage}%`;
      glowParticleLeft.style.setProperty(
        "--travel-distance",
        `-${travelDistanceLeft}px`,
      );

      const glowParticleRight = document.createElement("div");
      glowParticleRight.className = "glow-particle";
      glowParticleRight.style.left = `${entryXPercentage}%`;
      glowParticleRight.style.setProperty(
        "--travel-distance",
        `${travelDistanceRight}px`,
      );

      const handleLeftAnimationEnd = () => glowParticleLeft.remove();
      const handleRightAnimationEnd = () => glowParticleRight.remove();

      glowParticleLeft.addEventListener("animationend", handleLeftAnimationEnd);
      glowParticleRight.addEventListener(
        "animationend",
        handleRightAnimationEnd,
      );

      container.appendChild(glowParticleLeft);
      container.appendChild(glowParticleRight);
    };

    row.addEventListener("mouseenter", handleMouseEnter);

    const handleCleanup = () => {
      row.removeEventListener("mouseenter", handleMouseEnter);
    };

    return handleCleanup;
  }, [isVisibleString, isShineEffectEnabled, rowRef]);

  return containerRef;
}
