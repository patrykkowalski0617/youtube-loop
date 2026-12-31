import styled, { css } from "styled-components";
import { color, customScrollbar, element, elevation, font, HAIRLINE_TOP_SHADOW, packageRoot, PickerOption, radius, SCROLLBAR_WIDTH, space, WarningMark } from "#components/ui";

import { SHAPE_PICKER_PROPERTY as property } from "../../constants";

export { PickerLed as Led } from "#components/ui";

export const Option = styled(PickerOption)`
  background: var(${property.itemBackground}, transparent);
  color: var(${property.itemForeground}, inherit);
  border-radius: var(${property.itemRadius}, 0);
  box-shadow: var(${property.itemShadow}, none);

  ${({ $active }) =>
    $active &&
    css`
      background: var(
        ${property.itemSelectedBackground},
        var(${property.itemBackground}, transparent)
      );
    `}

  @media (hover: hover) {
    &:hover {
      background: var(
        ${property.itemHoverBackground},
        ${color.surfaceHover}
      );
      ${({ $active }) =>
        $active &&
        css`
          background: var(
            ${property.itemSelectedBackground},
            var(${property.itemHoverBackground}, ${color.surfaceHover})
          );
        `}
    }
  }

  &:focus-visible {
    outline: 2px solid ${color.brand};
    outline-offset: -2px;
  }
`;

const panelSurface = css`
  padding: ${space._4};
  background: ${color.bg};
  border-radius: ${radius.lg};
  box-shadow: ${HAIRLINE_TOP_SHADOW}, ${elevation("shapePicker")};
`;

export const Panel = styled.div<{ $surface: boolean }>`
  ${packageRoot}
  display: flex;
  flex-direction: column;
  gap: ${space._2};
  ${({ $surface }) => $surface && panelSurface}
`;

export const TitleRow = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: ${element.heightSm};
  text-align: center;
`;

export const Title = styled.h2`
  font-family: ${font.family};
  font-size: ${font.lg};
  font-weight: ${font.bold};
  color: ${color.fg};
`;

export const ShapeList = styled.div`
  overflow-y: auto;
  max-height: var(${property.maxHeight}, 600px);
  margin-right: calc(-1 * ${SCROLLBAR_WIDTH});
  ${customScrollbar}
  ul {
    display: flex;
    flex-direction: column;
    gap: var(${property.gap}, 0);
    padding: var(${property.gap}, 0);
    list-style: none;
  }
`;

export const RootNote = styled.span`
  opacity: 0.5;
`;

export const ShapeName = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 0;
`;

export const ShapeNames = styled.span`
  flex: 1 1 0;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
`;

export const ShapeNameLine = styled.span`
  display: block;
  word-break: break-word;
`;

export const ShapeWarningMark = styled(WarningMark)`
  position: relative;
  opacity: 0.7;
  margin-left: 5px;
`;
