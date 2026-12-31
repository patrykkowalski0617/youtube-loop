import { createContext } from "react";

import type { dictionaries } from "./dictionaries";

export type Language = keyof typeof dictionaries;

export const LanguageContext = createContext<Language>("en");
