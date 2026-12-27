import {
  marksClass,
  NoteEditor,
  useFragmentGestures,
  useFragmentMarks,
} from "@/components/NoteEditor";
import { TRASH_SVG } from "@/components/ui";
import { type Fragment } from "@/core";
import { useTranslation } from "@/hooks";
import { removeFragment } from "@/player";
import { RowShell } from "../RowShell";
import { RowText } from "../RowText";

const ROW_CLASS = "ytloop-fragment-row";
const LOAD_CLASS = "ytloop-fragment-load";
const LOAD_EDITING_CLASS = `${LOAD_CLASS} is-editing`;
const TRASH_ICON = { __html: TRASH_SVG };

interface FragmentRowProps {
  fragment: Fragment;
}

export function FragmentRow({ fragment }: FragmentRowProps) {
  const t = useTranslation();
  const [marks, hover] = useFragmentMarks(fragment, "list");
  const gestures = useFragmentGestures(fragment, "list", marks.selected);
  return (
    <RowShell
      id={fragment.id}
      className={marksClass(ROW_CLASS, marks)}
      loadClassName={marks.editingHere ? LOAD_EDITING_CLASS : LOAD_CLASS}
      loadProps={gestures}
      action={
        <button
          className="ytloop-fragment-remove"
          title={t.fragments.remove}
          onClick={() => {
            removeFragment(fragment.id);
          }}
          dangerouslySetInnerHTML={TRASH_ICON}
        />
      }
      {...hover}
    >
      {marks.editingHere ? (
        <NoteEditor />
      ) : (
        <RowText fragment={fragment} note={marks.draft ?? fragment.comment} />
      )}
    </RowShell>
  );
}
