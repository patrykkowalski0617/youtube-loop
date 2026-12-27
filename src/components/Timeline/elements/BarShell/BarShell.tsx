import { type ComponentPropsWithoutRef, type CSSProperties } from "react";

import { type LanePlacement, PERCENT } from "@/core";

const LANE_PROPERTY = "--ytloop-lane";

interface BarShellProps extends ComponentPropsWithoutRef<"div"> {
  placement: LanePlacement;
  duration: number;
}

const share = (seconds: number, duration: number): string => `${(seconds / duration) * PERCENT}%`;

export function BarShell({ placement, duration, ...rest }: BarShellProps) {
  const { fragment, lane } = placement;
  const style = {
    left: share(fragment.start, duration),
    width: share(fragment.end - fragment.start, duration),
    [LANE_PROPERTY]: String(lane),
  } as CSSProperties;
  return <div data-id={fragment.id} role="button" tabIndex={0} style={style} {...rest} />;
}
