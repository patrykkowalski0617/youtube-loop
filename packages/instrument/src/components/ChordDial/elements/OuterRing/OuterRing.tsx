import { type CSSProperties } from "react";

import { useChipTints, useChordDialView } from "../../hooks";

import * as S from "./parts";

import { CHIP_ORBIT, CHIP_ROLE_VAR } from "./constants";

export function OuterRing() {
  const { chips, litSlot, chipRole } = useChordDialView();
  const tints = useChipTints();

  return (
    <>
      {chips.map(({ slot, label }, index) => {
        const lit = slot === litSlot;

        return (
          <S.Chip
            key={slot}
            {...CHIP_ORBIT}
            $rimmed={chipRole === "rim"}
            data-lit={lit ? "" : undefined}
            aria-current={lit ? "true" : undefined}
            style={
              {
                "--point-index": slot,
                [CHIP_ROLE_VAR]: tints[index],
              } as CSSProperties
            }
          >
            <S.ChipLabel>{label}</S.ChipLabel>
          </S.Chip>
        );
      })}
    </>
  );
}
