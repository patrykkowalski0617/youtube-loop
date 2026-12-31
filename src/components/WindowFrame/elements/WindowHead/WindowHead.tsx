import { type ReactNode } from "react";

import { MINIMIZE_SVG } from "@/components/ui";
import { useTranslation } from "@/hooks";
import { WINDOW_HEAD_CLASS } from "../../helpers";

const MINIMIZE_ICON = { __html: MINIMIZE_SVG };

interface WindowHeadProps {
  id?: string | undefined;
  name: string;
  title: ReactNode;
  actions?: ReactNode;
  onMinimize: () => void;
}

export function WindowHead({ id, name, title, actions, onMinimize }: WindowHeadProps) {
  const t = useTranslation();
  return (
    <header className={WINDOW_HEAD_CLASS} id={id}>
      <span className="ytloop-brand">{title}</span>
      {actions}
      <button
        className="ytloop-minimize"
        title={t.windows.minimize(name)}
        aria-label={t.windows.minimize(name)}
        onClick={onMinimize}
        dangerouslySetInnerHTML={MINIMIZE_ICON}
      />
    </header>
  );
}
