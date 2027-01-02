import styled from "styled-components";

import { color, notePill } from "#components/ui";

const RING_GAP = "8px";
const ringColor = `var(--instrument-pitch-ring, ${color.white})`;

export const Ring = styled.div`
  position: absolute;
  left: 50%;
  top: 50%;
  width: calc(${notePill.width} + ${RING_GAP});
  height: calc(${notePill.height} + ${RING_GAP});
  transform: translate(-50%, -50%);
  border: 2px solid ${ringColor};
  border-radius: calc(${notePill.radius} + ${RING_GAP} / 2);
  box-shadow:
    0 0 0 2px ${color.black},
    0 0 10px 3px color-mix(in oklab, ${ringColor} 70%, transparent);
  pointer-events: none;
  z-index: 60;
`;
