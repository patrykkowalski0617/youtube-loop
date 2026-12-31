export const portalHost = (node: Node): Element | DocumentFragment => {
  const root = node.getRootNode();

  return root instanceof ShadowRoot ? root : (node.ownerDocument ?? document).body;
};
