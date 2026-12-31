import { css, keyframes } from "styled-components";

import { duration, ease } from "./tokens";

export const createLedPulse = (ledColor: string) => keyframes`
  0%, 100% {
    box-shadow:
      0 0 3px  color-mix(in oklab, ${ledColor} 80%, transparent),
      0 0 8px  color-mix(in oklab, ${ledColor} 40%, transparent),
      0 0 16px color-mix(in oklab, ${ledColor} 20%, transparent);
  }
  50% {
    box-shadow:
      0 0 5px  color-mix(in oklab, ${ledColor} 90%, transparent),
      0 0 12px color-mix(in oklab, ${ledColor} 50%, transparent),
      0 0 22px color-mix(in oklab, ${ledColor} 25%, transparent);
  }
`;

const SETTLE_DURATION = "900ms";
const SETTLE_STAGGER = "110ms";
const SETTLE_LEAD_IN = "700ms";
const SETTLE_ATTRIBUTE = "data-settle";
const SETTLE_GLOW_ATTRIBUTE = "data-settle-glow";
export const SETTLE_READY_ATTRIBUTE = "data-settle-ready";
const SETTLE_PENDING_ATTRIBUTE = "data-settle-pending";

export const settleHost = css`
  &[${SETTLE_PENDING_ATTRIBUTE}]
    [${SETTLE_ATTRIBUTE}]:not([${SETTLE_GLOW_ATTRIBUTE}]) {
    opacity: 0;
  }

  &[${SETTLE_PENDING_ATTRIBUTE}] [${SETTLE_GLOW_ATTRIBUTE}]::before {
    opacity: 0;
  }
`;

export const settleFrames = keyframes`
  from {
    opacity: 0;
    transform: scale(1.008);
  }
  to {
    opacity: 1;
    transform: scale(1);
  }
`;

export const stillWhenReducedMotion = css`
  @media (prefers-reduced-motion: reduce) {
    animation: none;
  }
`;

const settleFadeFrames = keyframes`
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
`;

const settleTiming = (frames: ReturnType<typeof keyframes>, target = "") => css`
  &[${SETTLE_READY_ATTRIBUTE}]${target} {
    animation: ${frames} ${SETTLE_DURATION} ${ease.inOut} backwards;
    animation-delay: calc(
      ${SETTLE_LEAD_IN} + var(--settle-index, 0) * ${SETTLE_STAGGER}
    );
    will-change: transform, opacity;

    @media (prefers-reduced-motion: reduce) {
      animation: none;
      will-change: auto;
    }
  }
`;

export const settleFadeGlow = settleTiming(settleFadeFrames, "::before");

export const settleIn = settleTiming(settleFrames);

export const HUSH_ATTRIBUTE = "data-hushed";

export const hushMarker = (isHushed: boolean) => ({
  [HUSH_ATTRIBUTE]: String(isHushed),
});

export const hushedAway = css`
  opacity: 0;
  pointer-events: none;
  transition-duration: ${duration.settle};
`;

export const hushable = css`
  opacity: 1;
  transition: opacity ${duration.fast} ${ease.out};

  [${HUSH_ATTRIBUTE}="true"] & {
    ${hushedAway}
  }
`;
