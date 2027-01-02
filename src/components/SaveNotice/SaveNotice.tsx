import { useLanguage, usePlayerStore, useTranslation } from "@/hooks";

export function SaveNotice() {
  const t = useTranslation();
  const language = useLanguage();
  const failed = usePlayerStore((s) => s.saveFailed);
  if (!failed) return null;
  return (
    <p className="ytloop-save-notice" role="alert" lang={language}>
      {t.saveFailed}
    </p>
  );
}
