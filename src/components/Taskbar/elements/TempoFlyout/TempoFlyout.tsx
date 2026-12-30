import { type CSSProperties } from "react";

import { Tempo } from "@/components/Panel";
import { raiseWindow, useWindowStackStore } from "@/store";
import { TEMPO_FLYOUT_ID } from "../../helpers";

export function TempoFlyout({ open }: { open: boolean }) {
  const depth = useWindowStackStore((s) => s.order.indexOf("tempo"));
  return (
    <div
      id={TEMPO_FLYOUT_ID}
      className="ytloop-window ytloop-flyout"
      hidden={!open}
      style={{ "--ytloop-stack": depth } as CSSProperties}
      onPointerDownCapture={() => {
        raiseWindow("tempo");
      }}
    >
      <Tempo />
    </div>
  );
}
