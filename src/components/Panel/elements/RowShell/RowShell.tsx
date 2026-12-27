import { type ComponentPropsWithoutRef, type ReactNode, type Ref } from "react";

interface RowShellProps extends ComponentPropsWithoutRef<"li"> {
  id: string;
  loadClassName: string;
  loadProps: ComponentPropsWithoutRef<"div">;
  action?: ReactNode;
  ref?: Ref<HTMLLIElement>;
}

export function RowShell({
  id,
  loadClassName,
  loadProps,
  action,
  children,
  ...rest
}: RowShellProps) {
  return (
    <li data-id={id} {...rest}>
      <div className={loadClassName} role="button" tabIndex={0} {...loadProps}>
        {children}
      </div>
      {action}
    </li>
  );
}
