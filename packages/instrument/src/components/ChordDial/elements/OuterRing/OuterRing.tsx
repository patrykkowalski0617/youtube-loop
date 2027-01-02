import { useChipTints, useChordDialView } from "../../hooks";

import { CHIP_ORBIT, CHIP_ROLE_VAR } from "./constants";
import * as S from "./parts";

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
            style={{
              "--point-index": slot,
              [CHIP_ROLE_VAR]: tints[index],
            }}
          >
            <S.ChipLabel>{label}</S.ChipLabel>
          </S.Chip>
        );
      })}
    </>
  );
}
