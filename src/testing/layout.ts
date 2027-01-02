interface Size {
  width?: number;
  height?: number;
}

export function sizeNode(node: HTMLElement, { width = 0, height = 0 }: Size): void {
  Object.defineProperties(node, {
    offsetWidth: { configurable: true, value: width },
    offsetHeight: { configurable: true, value: height },
    clientWidth: { configurable: true, value: width },
  });
}

export function placeNode(node: Element, place: Partial<DOMRect>): void {
  node.getBoundingClientRect = () =>
    ({ left: 0, top: 0, right: 0, bottom: 0, width: 0, height: 0, ...place }) as DOMRect;
}
