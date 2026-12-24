import { el } from "./dom";

export interface Choice<T extends string | number> {
  value: T;
  label: string;
  title?: string;
}

export const SEGMENTED_CLASS = "ytloop-segmented";
export const SEGMENTED_OPTION_CLASS = "ytloop-segmented-btn";
export const SEGMENTED_SELECTED_CLASS = "selected";

export function segmented<T extends string | number>(
  choices: Choice<T>[],
  current: T,
  pick: (value: T) => void,
  extraClass?: string,
): HTMLElement {
  const group = el("div", extraClass ? `${SEGMENTED_CLASS} ${extraClass}` : SEGMENTED_CLASS);
  for (const choice of choices) {
    const button = el("button", SEGMENTED_OPTION_CLASS, choice.label);
    if (choice.title) button.title = choice.title;
    if (choice.value === current) button.classList.add(SEGMENTED_SELECTED_CLASS);
    button.addEventListener("click", () => {
      pick(choice.value);
    });
    group.append(button);
  }
  return group;
}
