import { useStore } from "zustand";

import { type PanelState, panelStore } from "../panel";

export const usePanelStore = <T>(selector: (state: PanelState) => T): T =>
  useStore(panelStore, selector);
