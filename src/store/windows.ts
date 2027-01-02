import { createStore } from "zustand/vanilla";

interface AutoOpened {
  videoId: string | null;
  mount: number;
}

export interface WindowsState {
  mounted: boolean;
  visible: boolean;
  mount: number;
  flashes: number;
  autoOpened: AutoOpened | null;
}

export const windowsStore = createStore<WindowsState>()(() => ({
  mounted: false,
  visible: false,
  mount: 0,
  flashes: 0,
  autoOpened: null,
}));

export const windowsState = (): WindowsState => windowsStore.getState();

export function mountWindows(): void {
  if (windowsState().mounted) return;
  windowsStore.setState((s) => ({ mounted: true, visible: false, mount: s.mount + 1 }));
}

export function unmountWindows(): void {
  windowsStore.setState({ mounted: false, visible: false });
}

/** @internal */
export function setWindowsShown(visible: boolean): void {
  if (windowsState().mounted) windowsStore.setState({ visible });
}

export function showWindows(): void {
  mountWindows();
  windowsStore.setState((s) => ({ visible: true, flashes: s.flashes + 1 }));
}

function claimAutoOpen(videoId: string | null): boolean {
  const { autoOpened, mount } = windowsState();
  if (autoOpened?.videoId === videoId && autoOpened.mount === mount) return false;
  windowsStore.setState({ autoOpened: { videoId, mount } });
  return true;
}

export function autoOpenWindows(videoId: string | null, open: boolean): void {
  if (claimAutoOpen(videoId)) setWindowsShown(open);
}

/** @internal */
export function resetWindows(): void {
  windowsStore.setState({ mounted: false, visible: false, flashes: 0, autoOpened: null });
}
