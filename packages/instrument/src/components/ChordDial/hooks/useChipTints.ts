import { useMemo } from "react";

import { getChordRole } from "#utils";

import { roleColor, toneColor } from "#components/ui";
import { OUTER_PHYSICAL_INDEX_TO_BASE_CHORD } from "../constants";
import { resolveBaseChordKey } from "../helpers";
import { useChordDialView } from "./useChordDialView";
import { useDialChips } from "./useDialChips";

export const useChipTints = (): string[] => {
  const { mode } = useChordDialView();
  const chips = useDialChips();

  return useMemo(
    () =>
      chips.map(({ id, degree }) =>
        degree
          ? toneColor[degree.role]
          : roleColor[
              getChordRole(
                resolveBaseChordKey(
                  OUTER_PHYSICAL_INDEX_TO_BASE_CHORD[id],
                  mode,
                ),
                mode,
              )
            ],
      ),
    [chips, mode],
  );
};
