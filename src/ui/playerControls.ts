import { getPlayerElement } from "../youtube";

const REVEAL_CLASS = "ytloop-reveal-controls";

export function revealPlayerControls(active: boolean): void {
  getPlayerElement()?.classList.toggle(REVEAL_CLASS, active);
}
