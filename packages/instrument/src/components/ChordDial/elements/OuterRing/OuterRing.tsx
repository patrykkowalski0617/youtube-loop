import { type CSSProperties } from "react";
import { useMediaQuery } from "#hooks";
import { useTranslation } from "#i18n";

import { DEGREES_PER_POSITION } from "../../constants";
import { chipAngleOf } from "../../helpers";
import {
  useChipTints,
  useChordDial,
  useChordDialView,
  useChordPreview,
  useDialChips,
  useHoveredChordSlot,
  useSelectedChip,
} from "../../hooks";

import * as S from "./parts";

import { CHIP_ORBIT, CHIP_ROLE_VAR, SETTLED_DEGREES } from "./constants";

export function OuterRing() {
  const onNodeClick = useChordDial((s) => s.handleOuterNodeClick);
  const setHoveredChordSlot = useChordDial((s) => s.setHoveredChordSlot);
  const chipAngles = useChordDial((s) => s.chipAngles);
  const chips = useDialChips();
  const tints = useChipTints();
  const rimmed = useChordDialView().chipRole === "rim";
  const hoveredChordSlot = useHoveredChordSlot();
  const canHover = useMediaQuery("(hover: hover)");
  const t = useTranslation();
  const { preview, clearPreview } = useChordPreview();
  const isSelected = useSelectedChip();

  const isSliding = chips.some(
    ({ id, slot }) =>
      Math.abs(
        chipAngleOf(chipAngles, id, slot) - slot * DEGREES_PER_POSITION,
      ) > SETTLED_DEGREES,
  );

  const hovered = chips.find(({ id }) => id === hoveredChordSlot);

  return (
    <>
      {hovered && (
        <S.HoverAnchor
          {...CHIP_ORBIT}
          style={{ "--point-index": hovered.id } as CSSProperties}
          onMouseLeave={() => {
            setHoveredChordSlot(null);
            clearPreview();
          }}
          onClick={() => onNodeClick?.(hovered.id, hovered.isBorrowed)}
          aria-hidden
        />
      )}

      {chips.map(({ id, slot, label, isBorrowed, degree }, index) => {
        const selected = !degree && isSelected(id, isBorrowed);

        return (
          <S.Chip
            key={id}
            {...CHIP_ORBIT}
            $inert={isSliding || hovered !== undefined}
            $rimmed={rimmed}
            data-hovered={hovered?.id === id ? "" : undefined}
            data-selected={selected ? "" : undefined}
            aria-current={selected ? "true" : undefined}
            style={
              {
                "--point-index":
                  chipAngleOf(chipAngles, id, slot) / DEGREES_PER_POSITION,
                [CHIP_ROLE_VAR]: tints[index],
              } as CSSProperties
            }
            onMouseEnter={
              canHover
                ? () => {
                    setHoveredChordSlot(id);
                    preview(id, isBorrowed);
                  }
                : undefined
            }
            onFocus={(event) => {
              if (event.currentTarget.matches(":focus-visible"))
                preview(id, isBorrowed);
            }}
            onBlur={clearPreview}
            onClick={() => onNodeClick?.(id, isBorrowed)}
          >
            <S.ChipLabel>{label}</S.ChipLabel>
            {degree && (
              <S.ChipCaption>{t.noteRoles[degree.role]}</S.ChipCaption>
            )}
          </S.Chip>
        );
      })}
    </>
  );
}
