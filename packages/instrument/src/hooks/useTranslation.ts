import { useContext } from "react";

import { dictionaries, type Dictionary, LanguageContext } from "#i18n";

export const useTranslation = (): Dictionary => dictionaries[useContext(LanguageContext)];
