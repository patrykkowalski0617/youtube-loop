import { ESCAPE_KEY } from "@/components/ui";

interface Choice {
  id: string;
  name: string;
}

interface ChoiceListProps {
  label: string;
  groups: { label: string; choices: Choice[] }[];
  onChoose: (id: string) => void;
}

export function ChoiceList({ label, groups, onChoose }: ChoiceListProps) {
  return (
    <span className="ytloop-bars-choice">
      <select
        value=""
        aria-label={label}
        onKeyDown={(e) => {
          if (e.key !== ESCAPE_KEY) e.stopPropagation();
        }}
        onChange={(e) => {
          onChoose(e.target.value);
        }}
      >
        <option value="" disabled>
          {label}
        </option>
        {groups.map((group) => (
          <optgroup key={group.label} label={group.label}>
            {group.choices.map(({ id, name }) => (
              <option key={id} value={id}>
                {name}
              </option>
            ))}
          </optgroup>
        ))}
      </select>
    </span>
  );
}
