import { useSyncExternalStore } from "react";

import { watchPage } from "@/store";

export const useHostNode = (selector: string): Element | null =>
  useSyncExternalStore(watchPage, () => document.querySelector(selector));
