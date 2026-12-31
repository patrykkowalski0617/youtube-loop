import { LanguageContext } from "#i18n";

import { ShapePickerPanel } from "./elements/ShapePickerPanel";

import type { ShapePickerProps } from "./types";

export function ShapePicker({ language = "en", ...props }: ShapePickerProps) {
  return (
    <LanguageContext.Provider value={language}>
      <ShapePickerPanel {...props} />
    </LanguageContext.Provider>
  );
}
