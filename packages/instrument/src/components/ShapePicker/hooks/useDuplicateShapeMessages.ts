import { useMemo } from "react";

import { useTranslation } from "#i18n";

interface LabeledOption {
  value: string;
  labelRootNote: string;
  labelShapeName: string;
}

export const useDuplicateShapeMessages = (
  options: LabeledOption[],
  duplicateMarks: Map<string, string>,
): Map<string, string> => {
  const t = useTranslation();

  return useMemo(() => {
    const formatMessage = (siblingNames: string[]): string => {
      if (siblingNames.length === 0) {
        return t.shapePicker.duplicateGeneric;
      }
      const list =
        siblingNames.length === 1
          ? siblingNames[0]
          : `${siblingNames.slice(0, -1).join(", ")} ${t.common.and} ${siblingNames[siblingNames.length - 1]}`;
      return t.shapePicker.duplicateNamed(list);
    };

    const valuesByMark = new Map<string, string[]>();
    options.forEach((option) => {
      const mark = duplicateMarks.get(option.value);
      if (!mark) return;
      valuesByMark.set(mark, [...(valuesByMark.get(mark) ?? []), option.value]);
    });

    const nameByValue = new Map(
      options.map((option) => [
        option.value,
        `${option.labelRootNote} ${option.labelShapeName}`.trim(),
      ]),
    );

    const messages = new Map<string, string>();
    options.forEach((option) => {
      const mark = duplicateMarks.get(option.value);
      if (!mark) return;
      const siblingNames = (valuesByMark.get(mark) ?? [])
        .filter((value) => value !== option.value)
        .map((value) => nameByValue.get(value))
        .filter((name): name is string => Boolean(name));
      messages.set(option.value, formatMessage(siblingNames));
    });

    return messages;
  }, [options, duplicateMarks, t]);
};
