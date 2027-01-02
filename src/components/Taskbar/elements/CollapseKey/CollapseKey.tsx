import { COLLAPSE_SVG } from "@/components/ui";
import { useTranslation } from "@/hooks";
import { setCollapsed } from "@/player";

const COLLAPSE_ICON = { __html: COLLAPSE_SVG };

const collapse = (): void => {
  setCollapsed(true);
};

export function CollapseKey() {
  const t = useTranslation();
  return (
    <button
      className="ytloop-task ytloop-collapse"
      title={t.windows.collapse}
      aria-label={t.windows.collapse}
      onClick={collapse}
      dangerouslySetInnerHTML={COLLAPSE_ICON}
    />
  );
}
