import { useLanguage, useTranslation } from "@/hooks";
import { setCollapsed } from "@/player";

const expand = (): void => {
  setCollapsed(false);
};

export function ExpandKey() {
  const t = useTranslation();
  const language = useLanguage();
  return (
    <button
      id="ytloop-expand"
      lang={language}
      title={t.windows.expand}
      aria-label={t.windows.expand}
      onClick={expand}
    />
  );
}
