import styled, { css } from "styled-components";
import { createLedPulse } from "#components/ui/animations";
import { color, duration } from "../tokens";

export const Led = styled.div<{
  $active: boolean;
  $color?: string;
  $borderColor?: string;
  $current?: boolean;
}>`
  ${({ $active, $color, $borderColor, $current }) => {
    const customColor = $color ? $color : color.led;
    const customBorderColor = $borderColor ? $borderColor : color.borderHover;
    return css`
      width: 12px;
      height: 12px;
      border-radius: 50%;
      flex-shrink: 0;
      border: 1px solid color-mix(in oklab, ${customColor} 15%, transparent);
      background-color: color-mix(in oklab, ${customColor} 20%, ${color.void});
      box-shadow: none;
      transition:
        background-color 0ms,
        border-color ${duration.crawl} ease,
        box-shadow ${duration.crawl} ease;
      position: relative;

      ${$active &&
      css`
        transition:
          background-color 0ms,
          border-color 0ms,
          box-shadow 0ms;
        background-color: ${customColor};
        border-color: ${customBorderColor};
        box-shadow:
          0 0 4px color-mix(in oklab, ${customColor} 80%, transparent),
          0 0 10px color-mix(in oklab, ${customColor} 40%, transparent),
          0 0 20px color-mix(in oklab, ${customColor} 20%, transparent);
        animation: ${createLedPulse(customColor)} 2s ease-in-out infinite;
      `}
      ${$current &&
      css`
        outline: 2px solid color-mix(in oklab, ${color.fg} 70%, transparent);
        outline-offset: 2px;
      `}
    `;
  }}
`;
