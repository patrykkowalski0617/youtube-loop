import { type Dictionary, t } from "@/i18n";

import { useLanguage } from "./useLanguage";

export function useTranslation(): Dictionary {
  useLanguage();
  return t;
}
