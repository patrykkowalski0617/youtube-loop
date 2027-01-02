import { useMemo } from "react";

import { roleColor } from "#components/ui";

import { useChordDialView } from "./useChordDialView";

export const useChipTints = (): string[] => {
  const { chips } = useChordDialView();

  return useMemo(() => chips.map(({ role }) => roleColor[role]), [chips]);
};
