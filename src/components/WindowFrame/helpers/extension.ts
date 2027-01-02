import { boxOf } from "@/components/ui";
import { type Box } from "@/core";

const EXTENSION_SELECTOR = "[data-window-extension]";

export const extensionWidth = (node: HTMLElement): number =>
  node.querySelector<HTMLElement>(EXTENSION_SELECTOR)?.offsetWidth ?? 0;

export function boxWithoutExtension(node: HTMLElement): Box {
  const { width, height } = boxOf(node);
  return { width: width - extensionWidth(node), height };
}
