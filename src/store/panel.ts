import { createStore } from "zustand/vanilla";

interface AutoOpened {
  videoId: string | null;
  mount: number;
}

interface PanelState {
  visible: boolean;
  mount: number;
  autoOpened: AutoOpened | null;
}

const panel = createStore<PanelState>()(() => ({ visible: false, mount: 0, autoOpened: null }));

export const panelState = (): PanelState => panel.getState();

export function setPanelShown(visible: boolean): void {
  panel.setState({ visible });
}

export function notePanelMounted(): void {
  panel.setState((s) => ({ mount: s.mount + 1 }));
}

export function claimAutoOpen(videoId: string | null): boolean {
  const { autoOpened, mount } = panelState();
  if (autoOpened?.videoId === videoId && autoOpened.mount === mount) return false;
  panel.setState({ autoOpened: { videoId, mount } });
  return true;
}
