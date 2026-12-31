import { type MouseEvent } from "react";

import { TRASH_SVG } from "@/components/ui";

const TRASH_ICON = { __html: TRASH_SVG };

const swallow = (e: MouseEvent): void => {
  e.preventDefault();
  e.stopPropagation();
};

export function BarRemove({ label, onRemove }: { label: string; onRemove: () => void }) {
  return (
    <button
      className="ytloop-bar-remove"
      title={label}
      aria-label={label}
      onClick={(e) => {
        swallow(e);
        onRemove();
      }}
      onDoubleClick={swallow}
      onContextMenu={swallow}
      dangerouslySetInnerHTML={TRASH_ICON}
    />
  );
}
