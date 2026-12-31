import { type ReactNode, useCallback, useState } from "react";

import { StyleSheetManager } from "styled-components";

import { remToPx } from "./helpers";

const STYLE_PLUGINS = [remToPx];

export function PackageSurface({ children }: { children: ReactNode }) {
  const [root, setRoot] = useState<Node | null>(null);
  const keepRoot = useCallback((node: HTMLElement | null) => {
    if (node) setRoot(node.getRootNode());
  }, []);
  return (
    <div className="ytloop-package" ref={keepRoot}>
      {root ? (
        <StyleSheetManager target={root as unknown as HTMLElement} stylisPlugins={STYLE_PLUGINS}>
          {children}
        </StyleSheetManager>
      ) : null}
    </div>
  );
}
