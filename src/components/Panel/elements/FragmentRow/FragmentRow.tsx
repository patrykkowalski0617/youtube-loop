import {
  marksClass,
  NoteEditor,
  useFragmentGestures,
  useFragmentMarks,
} from "@/components/NoteEditor";
import { TRASH_SVG } from "@/components/ui";
import { formatTimePrecise, type Fragment } from "@/core";
import { useTranslation } from "@/hooks";
import { removeFragment } from "@/player";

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
    <li className={marksClass(ROW_CLASS, marks)} data-id={fragment.id} {...hover}>
      <div
        className={marks.editingHere ? LOAD_EDITING_CLASS : LOAD_CLASS}
        role="button"
        tabIndex={0}
        {...gestures}
      >
        {marks.editingHere ? (
          <NoteEditor />
        ) : (
          <>
            <span className="ytloop-fragment-range">
              {t.fragments.range(
                formatTimePrecise(fragment.start),
                formatTimePrecise(fragment.end),
              )}
            </span>
            <span className="ytloop-fragment-note">{marks.draft ?? fragment.comment}</span>
          </>
        )}
      </div>
      <button
        className="ytloop-fragment-remove"
        title={t.fragments.remove}
        onClick={() => {
          removeFragment(fragment.id);
        }}
        dangerouslySetInnerHTML={TRASH_ICON}
      />
    </li>
  );
}
