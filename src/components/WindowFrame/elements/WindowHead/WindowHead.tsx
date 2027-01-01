import { type ReactNode } from "react";

import { WINDOW_HEAD_CLASS } from "../../helpers";
import { MinimizeButton } from "../MinimizeButton";

interface WindowHeadProps {
  id?: string | undefined;
  name: string;
  title: ReactNode;
  actions?: ReactNode;
  onMinimize: () => void;
}

export function WindowHead({ id, name, title, actions, onMinimize }: WindowHeadProps) {
  return (
    <header className={WINDOW_HEAD_CLASS} id={id}>
      <span className="ytloop-brand">{title}</span>
      {actions}
      <MinimizeButton name={name} onMinimize={onMinimize} />
    </header>
  );
}
