import { useSyncExternalStore } from "react";

import { currentLanguage, type Language, onLanguageChange } from "@/i18n";

export const useLanguage = (): Language => useSyncExternalStore(onLanguageChange, currentLanguage);
