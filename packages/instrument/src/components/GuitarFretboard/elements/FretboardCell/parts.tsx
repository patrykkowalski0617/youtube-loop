import styled from "styled-components";
import { abyss, guitarColor } from "../../colors";
import { FRET_ROW_HEIGHT } from "../../constants";
import { baseChordMarkerSurface, borderHalo, keyTonalityHalo } from "../../mixins";

export const FretWrapper = styled.div<{ $isTargetInteractive: boolean }>`
  position: relative;
  flex: 1 1 0;
  height: ${FRET_ROW_HEIGHT};
  padding: 1px 4px;
  touch-action: manipulation;
  cursor: ${({ $isTargetInteractive }) =>
    $isTargetInteractive ? "pointer" : "default"};
`;

export const BaseChordMarker = styled.div`
  position: absolute;
  inset: 2px 4px;
  border-radius: 9px;
  transform: scale(1.05);
  pointer-events: none;
  z-index: 21;
  ${baseChordMarkerSurface}
  display: var(--instrument-chord-marker, block);
`;

export const Fret = styled.div<{
  $isVisibleString: boolean;
  $isInKeyTonality: boolean;
  $isBorderCell: boolean;
}>`
  height: 100%;
  width: 100%;
  padding: 2px;
  display: flex;
  justify-content: center;
  align-items: center;
  position: relative;
  z-index: 32;

  ${({ $isInKeyTonality, $isVisibleString }) =>
    $isInKeyTonality && $isVisibleString ? keyTonalityHalo(31) : ""}

  ${({ $isBorderCell }) => ($isBorderCell ? borderHalo(31) : "")}
`;

export const Nut = styled.div`
  pointer-events: none;
  width: 16px;
  position: absolute;
  border-radius: 4px;
  right: -1.5px;
  top: 8px;
  height: calc(600% - 14px);
  background-image:
    linear-gradient(
      180deg,
      color-mix(in oklab, ${guitarColor.instrument} 22%, ${abyss()}) 0%,
      ${abyss(0.45)} 7%,
      ${abyss(0)} 16%,
      ${guitarColor.sheen.warm} 32%,
      ${abyss(0)} 52%,
      ${abyss(0.22)} 76%,
      ${abyss(0.5)} 92%,
      color-mix(in oklab, ${guitarColor.instrument} 22%, ${abyss()}) 100%
    ),
    linear-gradient(
      90deg,
      color-mix(in oklab, ${guitarColor.neutral.muted} 70%, ${abyss()}) 0%,
      color-mix(in oklab, ${guitarColor.nut.highlight} 88%, ${guitarColor.instrument}) 12%,
      color-mix(in oklab, ${guitarColor.nut.mid} 88%, ${guitarColor.instrument}) 78%,
      ${abyss()} 100%
    );
  box-shadow:
    3px 0 6px 0 color-mix(in oklab, ${abyss()} 70%, transparent),
    inset 0 2px 3px -1px color-mix(in oklab, ${abyss()} 60%, transparent),
    inset 0 -2px 3px -1px color-mix(in oklab, ${abyss()} 60%, transparent);
  z-index: 20;
`;
