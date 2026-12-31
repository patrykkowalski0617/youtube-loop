import { useContext } from "react";

import { dictionaries, type Dictionary } from "./dictionaries";
import { LanguageContext } from "./languageContext";

export const useTranslation = (): Dictionary =>
  dictionaries[useContext(LanguageContext)];
