import { type CSSProperties, type MouseEvent, type ReactNode } from "react";

const HUE_PROPERTY = "--ytloop-tag-hue";
const CHIP_CLASS = "ytloop-tag";
const SELECTED_CHIP_CLASS = `${CHIP_CLASS} is-selected`;

export const tagHue = (hue: number): CSSProperties =>
  ({ [HUE_PROPERTY]: String(hue) }) as CSSProperties;

interface TagChipProps {
  hue: number;
  selected?: boolean;
  title?: string;
  onToggle?: (e: MouseEvent) => void;
  children: ReactNode;
}

export function TagChip({ hue, selected, title, onToggle, children }: TagChipProps) {
  const toggle = onToggle ? { role: "button", tabIndex: 0, title, onClick: onToggle } : {};
  return (
    <span className={selected ? SELECTED_CHIP_CLASS : CHIP_CLASS} style={tagHue(hue)} {...toggle}>
      {children}
    </span>
  );
}
