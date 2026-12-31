import styled from "styled-components";
import { duration } from "#components/ui";

import { guitarColor } from "#components/GuitarFretboard/colors";

export const GlowContainer = styled.div`
  position: absolute;
  inset: 0;
  pointer-events: none;
  overflow: visible;

  .glow-particle {
    position: absolute;
    top: 50%;
    transform: translate(-50%, -50%);
    height: 1px;
    width: 100px;
    background-color: ${guitarColor.shared.shine};
    box-shadow: 0 0 5px 0px ${guitarColor.shared.shineGlow};
    pointer-events: none;
    animation: particleTravel ${duration.slow} ease-out forwards;
  }

  @keyframes particleTravel {
    0% {
      opacity: 0;
      transform: translate(-50%, -50%);
    }
    10% {
      opacity: 1;
    }
    100% {
      opacity: 0;
      transform: translate(calc(-50% + var(--travel-distance)), -50%);
    }
  }
`;
