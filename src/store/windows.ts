import { createStore } from "zustand/vanilla";

export interface WindowsState {
  mounted: boolean;
  visible: boolean;
  flashes: number;
}

export const windowsStore = createStore<WindowsState>()(() => ({
  mounted: false,
  visible: false,
  flashes: 0,
}));

export const windowsState = (): WindowsState => windowsStore.getState();

export function mountWindows(): void {
  if (windowsState().mounted) return;
  windowsStore.setState({ mounted: true, visible: false });
}

export function unmountWindows(): void {
  windowsStore.setState({ mounted: false, visible: false });
}

export function setWindowsShown(visible: boolean): void {
  if (windowsState().mounted) windowsStore.setState({ visible });
}

export function showWindows(): void {
  mountWindows();
  windowsStore.setState((s) => ({ visible: true, flashes: s.flashes + 1 }));
}

/** @internal */
export function resetWindows(): void {
  windowsStore.setState({ mounted: false, visible: false, flashes: 0 });
}
