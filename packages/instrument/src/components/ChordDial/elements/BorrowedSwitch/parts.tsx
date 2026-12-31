import styled from "styled-components";
import { color, duration, element, elevation, font, space } from "#components/ui";

export const Switch = styled.button<{ $isOn: boolean }>`
  position: absolute;
  top: 0;
  right: 0;
  display: flex;
  align-items: center;
  gap: ${space._2};
  height: ${element.heightSm};
  padding: 0 ${space._3} 0 ${space._2};
  border-radius: 999px;
  cursor: pointer;
  color: ${color.fgMuted};
  font-family: ${font.family};
  font-size: ${font.xs};
  border: 1px solid color-mix(in oklab, ${color.fg} 16%, transparent);
  border-right-color: ${color.borderShade};
  border-bottom-color: ${color.borderShade};
  background: linear-gradient(
    160deg,
    color-mix(in oklab, ${color.fg} 18%, ${color.bg}),
    color-mix(in oklab, ${color.fg} 6%, ${color.bg})
  );
  box-shadow:
    inset 0 1px 0 color-mix(in oklab, ${color.fg} 26%, transparent),
    ${elevation("borrowedSwitch")};
  transition:
    color ${duration.fast} ease,
    background ${duration.fast} ease;

  &::before {
    content: "";
    width: 10px;
    height: 10px;
    border-radius: 50%;
    background: ${({ $isOn }) => ($isOn ? color.brand : color.surfaceActive)};
    box-shadow: ${({ $isOn }) =>
      $isOn
        ? `0 0 8px color-mix(in oklab, ${color.brand} 70%, transparent),
           inset 0 1px 0 color-mix(in oklab, ${color.fg} 40%, transparent)`
        : `inset 0 1px 0 color-mix(in oklab, ${color.fg} 20%, transparent)`};
    transition: background ${duration.fast} ease;
  }

  @media (hover: hover) {
    &:hover {
      color: ${color.fg};
      background: linear-gradient(
        160deg,
        color-mix(in oklab, ${color.fg} 26%, ${color.bg}),
        color-mix(in oklab, ${color.fg} 9%, ${color.bg})
      );
    }
  }

  &:active {
    filter: brightness(1.15);
  }
`;
