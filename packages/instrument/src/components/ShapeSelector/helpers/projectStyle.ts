import type { CSSProperties } from "react";

import { PROJECT_PROPERTIES } from "#components/ui";

export const projectStyle = (node: Element): CSSProperties => {
  const computed = getComputedStyle(node);

  return Object.fromEntries(
    PROJECT_PROPERTIES.flatMap((property) => {
      const value = computed.getPropertyValue(property).trim();
      return value ? [[property, value]] : [];
    }),
  ) as CSSProperties;
};
