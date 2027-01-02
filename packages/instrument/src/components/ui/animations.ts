import { css, keyframes } from "styled-components";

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
