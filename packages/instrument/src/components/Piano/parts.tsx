import styled from "styled-components";

import { elevation, instrumentElBRadius, packageRoot } from "#components/ui";

import { pianoColor } from "./colors";
import { BODY_RADIUS } from "./constants";

const bodyRadius = `${BODY_RADIUS} ${BODY_RADIUS} ${instrumentElBRadius} ${instrumentElBRadius}`;

export const Root = styled.div`
  ${packageRoot}
  display: flex;
  justify-content: center;
  max-width: 100%;
`;

export const Stand = styled.div`
  min-width: 0;
  max-width: 100%;
  border-radius: ${bodyRadius};
  box-shadow: ${elevation("piano")};
`;

export const Scroll = styled.div`
  overflow-x: auto;
  scrollbar-width: none;
`;

export const Body = styled.div`
  position: relative;
  width: fit-content;
  border: 3px solid ${pianoColor.rim};
  border-width: 3px 1px 0;
  border-radius: ${bodyRadius};
  background: color-mix(in oklab, ${pianoColor.dark} 90%, transparent);
`;

export const Keys = styled.div`
  display: flex;
  position: relative;
  z-index: 10;
  padding: 0 1px;
  user-select: none;
`;

export const TopShadow = styled.div`
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 32px;
  z-index: 15;
  pointer-events: none;
  border-radius: ${BODY_RADIUS} ${BODY_RADIUS} 0 0;
  background: linear-gradient(
    to bottom,
    ${pianoColor.dark},
    color-mix(in oklab, ${pianoColor.dark} 70%, transparent) 30%,
    transparent
  );
`;

export const SideShadow = styled.div<{ $side: "left" | "right" }>`
  position: absolute;
  top: 0;
  bottom: 0;
  width: 8px;
  z-index: 11;
  pointer-events: none;
  ${({ $side }) => $side}: 0;
  border-radius: ${({ $side }) =>
    $side === "left" ? `${BODY_RADIUS} 0 0 0` : `0 ${BODY_RADIUS} 0 0`};
  background: linear-gradient(
    to ${({ $side }) => ($side === "left" ? "right" : "left")},
    ${pianoColor.dark},
    transparent
  );
`;
