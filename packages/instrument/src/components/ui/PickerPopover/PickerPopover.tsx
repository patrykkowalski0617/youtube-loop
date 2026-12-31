import styled from "styled-components";
import { Led } from "../Led";
import { color, duration, space } from "../tokens";

export const PickerOption = styled.li<{ $active?: boolean }>`
  display: flex;
  align-items: flex-start;
  gap: ${space._2};
  padding: ${space._2} ${space._3};
  cursor: pointer;
  touch-action: manipulation;
  transition: background ${duration.fast} ease;
  @media (hover: hover) {
    &:hover {
      background: ${color.surfaceHover};
    }
  }
`;

export const PickerLed = styled(Led)`
  margin-left: auto;
  margin-top: 5px;
  flex-shrink: 0;
`;
