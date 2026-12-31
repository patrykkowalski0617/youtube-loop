import { useCallback, useState } from "react";

import { canAnimate } from "@/components/ui";

export function usePresence(shown: boolean) {
  const [state, setState] = useState({ shown, moving: false });
  if (state.shown !== shown) setState({ shown, moving: canAnimate() });
  const rest = useCallback(() => {
    setState((now) => ({ ...now, moving: false }));
  }, []);
  const present = shown || state.moving;
  const phase = state.moving ? (shown ? "in" : "out") : undefined;
  return { present, phase, rest };
}
