export function isFocused(node: Element): boolean {
  const root = node.getRootNode();
  const scope = root instanceof ShadowRoot || root instanceof Document ? root : document;
  return scope.activeElement === node;
}
