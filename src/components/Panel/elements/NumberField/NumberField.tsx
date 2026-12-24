import { type ScrubbableOptions } from "../../helpers";
import { ScrubField } from "../ScrubField";

export interface NumberFieldSpec {
  commit: (text: string) => void;
  scrub: ScrubbableOptions;
}

interface NumberFieldProps {
  id: string;
  label: string;
  value: string;
  spec: NumberFieldSpec;
}

export function NumberField({ id, label, value, spec }: NumberFieldProps) {
  return (
    <label className="ytloop-field">
      <span>{label}</span>
      <ScrubField id={id} value={value} commit={spec.commit} scrub={spec.scrub} decimal />
    </label>
  );
}
