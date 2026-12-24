import { createStore } from "zustand/vanilla";

interface AutoOpened {
  videoId: string | null;
  mount: number;
}

export interface PanelState {
  visible: boolean;
  mount: number;
  autoOpened: AutoOpened | null;
}

export const panelStore = createStore<PanelState>()(() => ({
  visible: false,
  mount: 0,
  autoOpened: null,
}));

export const panelState = (): PanelState => panelStore.getState();

export function setPanelShown(visible: boolean): void {
  panelStore.setState({ visible });
}

export function notePanelMounted(): void {
  panelStore.setState((s) => ({ mount: s.mount + 1 }));
}

export function claimAutoOpen(videoId: string | null): boolean {
  const { autoOpened, mount } = panelState();
  if (autoOpened?.videoId === videoId && autoOpened.mount === mount) return false;
  panelStore.setState({ autoOpened: { videoId, mount } });
  return true;
}
