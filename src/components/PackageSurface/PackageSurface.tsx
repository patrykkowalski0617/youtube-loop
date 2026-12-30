import { type ReactNode, useState } from "react";

import { StyleSheetManager } from "styled-components";

import { remToPx } from "./helpers";

const STYLE_PLUGINS = [remToPx];

export function PackageSurface({ children }: { children: ReactNode }) {
  const [root, setRoot] = useState<Node | null>(null);
  return (
    <div
      className="ytloop-package"
      ref={(node) => {
        setRoot(node?.getRootNode() ?? null);
      }}
    >
      {root ? (
        <StyleSheetManager target={root as unknown as HTMLElement} stylisPlugins={STYLE_PLUGINS}>
          {children}
        </StyleSheetManager>
      ) : null}
    </div>
  );
}
