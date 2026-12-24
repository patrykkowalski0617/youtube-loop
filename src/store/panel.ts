import { createStore } from "zustand/vanilla";

interface AutoOpened {
  videoId: string | null;
  mount: number;
}

export interface PanelState {
  mounted: boolean;
  visible: boolean;
  mount: number;
  flashes: number;
  autoOpened: AutoOpened | null;
}

export const panelStore = createStore<PanelState>()(() => ({
  mounted: false,
  visible: false,
  mount: 0,
  flashes: 0,
  autoOpened: null,
}));

export const panelState = (): PanelState => panelStore.getState();

export function mountPanel(): void {
  if (panelState().mounted) return;
  panelStore.setState((s) => ({ mounted: true, visible: false, mount: s.mount + 1 }));
}

export function unmountPanel(): void {
  panelStore.setState({ mounted: false, visible: false });
}

export function setPanelShown(visible: boolean): void {
  if (panelState().mounted) panelStore.setState({ visible });
}

export function togglePanel(): void {
  mountPanel();
  const show = !panelState().visible;
  panelStore.setState((s) => ({ visible: show, flashes: show ? s.flashes + 1 : s.flashes }));
}

function claimAutoOpen(videoId: string | null): boolean {
  const { autoOpened, mount } = panelState();
  if (autoOpened?.videoId === videoId && autoOpened.mount === mount) return false;
  panelStore.setState({ autoOpened: { videoId, mount } });
  return true;
}

export function autoOpenPanel(videoId: string | null, open: boolean): void {
  if (claimAutoOpen(videoId)) setPanelShown(open);
}

/** @internal */
export function resetPanel(): void {
  panelStore.setState({ mounted: false, visible: false, flashes: 0, autoOpened: null });
}
