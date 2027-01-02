import { TAG_NAME_MAX } from "@/core";
import { renameTag } from "@/player";
import { saveInBackground } from "@/storage";
import { useInlineField } from "../../hooks";

interface RenameFieldProps {
  name: string;
  onDone: () => void;
}

export function RenameField({ name, onDone }: RenameFieldProps) {
  const { field, saveTyped } = useInlineField((text) => {
    saveInBackground(renameTag(name, text));
  }, onDone);
  return (
    <input
      ref={field}
      className="ytloop-tag-rename"
      type="text"
      defaultValue={name}
      maxLength={TAG_NAME_MAX}
      onBlur={saveTyped}
      onClick={(e) => {
        e.stopPropagation();
      }}
    />
  );
}
