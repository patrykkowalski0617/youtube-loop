import { isHovered, setHovered } from "./fragmentState";

/** @internal */
export const HOVERED_CLASS = "hovered";

export function bindFragmentHover(node: HTMLElement, id: string): void {
  node.addEventListener("pointerenter", () => {
    setHovered(id);
  });
  node.addEventListener("pointerleave", () => {
    if (isHovered(id)) setHovered(null);
  });
}

export function markHovered(node: HTMLElement, id: string): void {
  node.classList.toggle(HOVERED_CLASS, isHovered(id));
}
