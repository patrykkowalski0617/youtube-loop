import { useTranslation } from "#i18n";

import { useShapeItemEvents, useShapePicker } from "../../hooks";

import type { ShapePickerProps } from "../../types";
import * as S from "./parts";

export function ShapePickerPanel(props: ShapePickerProps) {
  const { displayOptions, duplicateMessages, handleSelectShape } =
    useShapePicker(props);
  const itemEvents = useShapeItemEvents(
    props.onShapePreview,
    handleSelectShape,
  );
  const t = useTranslation();
  const { surface = true, showTitle = true } = props;

  return (
    <S.Panel $surface={surface}>
      {showTitle && (
        <S.TitleRow>
          <S.Title>{t.dial.chooseShape}</S.Title>
        </S.TitleRow>
      )}
      <S.ShapeList>
        <ul>
          {displayOptions.map((option) => (
            <S.Option
              key={option.key}
              $active={option.isSelected}
              {...itemEvents(option.value)}
            >
              {option.members.length > 1 ? (
                <S.ShapeNames>
                  {option.members.map((member) => (
                    <S.ShapeNameLine key={member.value}>
                      <S.RootNote>{member.labelRootNote}</S.RootNote>{" "}
                      {member.labelShapeName}
                    </S.ShapeNameLine>
                  ))}
                </S.ShapeNames>
              ) : (
                <>
                  <S.RootNote>{option.members[0].labelRootNote}</S.RootNote>
                  <S.ShapeName>
                    {option.members[0].labelShapeName}
                    {option.warningMark && (
                      <S.ShapeWarningMark
                        withPortal={false}
                        message={duplicateMessages.get(option.value)}
                      >
                        {option.warningMark}
                      </S.ShapeWarningMark>
                    )}
                  </S.ShapeName>
                </>
              )}
              <S.Led $active={option.isSelected} />
            </S.Option>
          ))}
        </ul>
      </S.ShapeList>
    </S.Panel>
  );
}
