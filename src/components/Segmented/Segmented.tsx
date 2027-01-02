import {
  type Choice,
  SEGMENTED_CLASS,
  SEGMENTED_OPTION_CLASS,
  SEGMENTED_SELECTED_CLASS,
} from "./helpers";

interface SegmentedProps<T extends string | number> {
  choices: Choice<T>[];
  current: T | T[];
  onPick: (value: T) => void;
  className?: string;
}

const SELECTED_OPTION_CLASS = `${SEGMENTED_OPTION_CLASS} ${SEGMENTED_SELECTED_CLASS}`;

export function Segmented<T extends string | number>({
  choices,
  current,
  onPick,
  className,
}: SegmentedProps<T>) {
  const several = Array.isArray(current);
  const chosen = several ? current : [current];
  return (
    <div className={className ? `${SEGMENTED_CLASS} ${className}` : SEGMENTED_CLASS}>
      {choices.map((choice) => (
        <button
          key={choice.value}
          className={chosen.includes(choice.value) ? SELECTED_OPTION_CLASS : SEGMENTED_OPTION_CLASS}
          aria-pressed={several ? chosen.includes(choice.value) : undefined}
          disabled={choice.disabled}
          title={choice.title}
          onClick={() => {
            onPick(choice.value);
          }}
        >
          {choice.label}
        </button>
      ))}
    </div>
  );
}
