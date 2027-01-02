import { type ReactNode } from "react";

import { LeaveButton, type LeaveButtonProps } from "./elements";
import { FIXED_HEAD_CLASS, WINDOW_HEAD_CLASS } from "./helpers";

interface WindowHeadProps extends LeaveButtonProps {
  id?: string | undefined;
  title: ReactNode;
  actions?: ReactNode;
  movable?: boolean;
}

export function WindowHead(props: WindowHeadProps) {
  const { id, title, actions, movable = false, ...leaving } = props;
  return (
    <header className={movable ? WINDOW_HEAD_CLASS : FIXED_HEAD_CLASS} id={id}>
      <span className="ytloop-brand">{title}</span>
      {actions}
      <LeaveButton {...leaving} />
    </header>
  );
}
