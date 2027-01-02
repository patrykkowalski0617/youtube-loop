export interface Choice<T extends string | number> {
  value: T;
  label: string;
  title?: string;
  disabled?: boolean;
}

export const SEGMENTED_CLASS = "ytloop-segmented";
export const SEGMENTED_OPTION_CLASS = "ytloop-segmented-btn";
export const SEGMENTED_SELECTED_CLASS = "selected";
