const REM_VALUE = /(\d*\.?\d+)rem\b/g;
const PACKAGE_ROOT_FONT_PX = 16;
const DECLARATION = "decl";
const PLUGIN_NAME = "remToPx";

interface StyleNode {
  type: string;
  value: string;
}

export function remToPx(node: StyleNode): void {
  if (node.type !== DECLARATION) return;
  node.value = node.value.replace(
    REM_VALUE,
    (_, rem: string) => `${Number(rem) * PACKAGE_ROOT_FONT_PX}px`,
  );
}

Object.defineProperty(remToPx, "name", { value: PLUGIN_NAME });
