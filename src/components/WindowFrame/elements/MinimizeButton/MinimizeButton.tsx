import { MINIMIZE_SVG } from "@/components/ui";
import { useTranslation } from "@/hooks";

const MINIMIZE_ICON = { __html: MINIMIZE_SVG };

interface MinimizeButtonProps {
  name: string;
  onMinimize: () => void;
}

export function MinimizeButton({ name, onMinimize }: MinimizeButtonProps) {
  const t = useTranslation();
  return (
    <button
      className="ytloop-minimize"
      title={t.windows.minimize(name)}
      aria-label={t.windows.minimize(name)}
      onClick={onMinimize}
      dangerouslySetInnerHTML={MINIMIZE_ICON}
    />
  );
}
