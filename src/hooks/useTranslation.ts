import { useSyncExternalStore } from "react";

import { currentLanguage, type Dictionary, onLanguageChange, t } from "@/i18n";

export function useTranslation(): Dictionary {
  useSyncExternalStore(onLanguageChange, currentLanguage);
  return t;
}
