import { type FocusEvent, type KeyboardEvent, useLayoutEffect, useRef } from "react";

import { isFocused } from "@/components/ui";
import { type ScrubbableOptions } from "../../helpers";
import { useScrub } from "../../hooks";

const ENTER_KEY = "Enter";
const DECIMAL_INPUT = "decimal";

interface ScrubFieldProps {
  id: string;
  value: string;
  commit: (text: string) => void;
  scrub: ScrubbableOptions;
  className?: string;
  label?: string;
  placeholder?: string;
  decimal?: boolean;
}

const leaveOnEnter = (e: KeyboardEvent<HTMLInputElement>): void => {
  if (e.key === ENTER_KEY) e.currentTarget.blur();
  e.stopPropagation();
};

export function ScrubField({
  id,
  value,
  commit,
  scrub,
  className,
  label,
  placeholder,
  decimal,
}: ScrubFieldProps) {
  const ref = useRef<HTMLInputElement>(null);
  useLayoutEffect(() => {
    const input = ref.current;
    if (input && !isFocused(input)) input.value = value;
  }, [value]);
  useScrub(ref, scrub);
  const commitOnLeave = (e: FocusEvent<HTMLInputElement>): void => {
    const input = e.currentTarget;
    commit(input.value);
    input.value = value;
  };
  return (
    <input
      ref={ref}
      type="text"
      id={id}
      className={className}
      placeholder={placeholder}
      aria-label={label}
      title={label}
      autoComplete="off"
      inputMode={decimal ? DECIMAL_INPUT : undefined}
      spellCheck={false}
      onBlur={commitOnLeave}
      onKeyDown={leaveOnEnter}
    />
  );
}
