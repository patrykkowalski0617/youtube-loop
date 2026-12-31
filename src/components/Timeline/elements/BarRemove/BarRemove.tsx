import { type MouseEvent } from "react";

import { TRASH_SVG } from "@/components/ui";
import { useTranslation } from "@/hooks";
import { removeFragment } from "@/player";

const TRASH_ICON = { __html: TRASH_SVG };

const swallow = (e: MouseEvent): void => {
  e.preventDefault();
  e.stopPropagation();
};

export function BarRemove({ fragmentId }: { fragmentId: string }) {
  const t = useTranslation();
  return (
    <button
      className="ytloop-bar-remove"
      title={t.fragments.remove}
      aria-label={t.fragments.remove}
      onClick={(e) => {
        swallow(e);
        removeFragment(fragmentId);
      }}
      onDoubleClick={swallow}
      onContextMenu={swallow}
      dangerouslySetInnerHTML={TRASH_ICON}
    />
  );
}
