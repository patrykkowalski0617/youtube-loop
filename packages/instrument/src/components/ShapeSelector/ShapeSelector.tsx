import { LanguageContext } from "#i18n";

import { SelectorDialog } from "./elements/SelectorDialog";

import type { ShapeSelectorProps } from "./types";

export function ShapeSelector({ language = "en", ...props }: ShapeSelectorProps) {
  return (
    <LanguageContext.Provider value={language}>
      <SelectorDialog {...props} />
    </LanguageContext.Provider>
  );
}
