import { useEffect, useRef } from "react";

import { type Fragment } from "@/core";
import { useTranslation } from "@/hooks";
import { RowShell } from "../RowShell";
import { RowText } from "../RowText";

interface DraftRowProps {
  fragment: Fragment;
}

export function DraftRow({ fragment }: DraftRowProps) {
  const t = useTranslation();
  const ref = useRef<HTMLLIElement>(null);
  useEffect(() => {
    const row = ref.current;
    if (row && "scrollIntoView" in row) row.scrollIntoView({ block: "nearest" });
  }, []);
  return (
    <RowShell
      ref={ref}
      id={fragment.id}
      className="ytloop-fragment-row is-draft"
      loadClassName="ytloop-fragment-load"
      loadProps={{ role: "note", tabIndex: -1 }}
    >
      <RowText fragment={fragment} note={t.fragments.draft} />
    </RowShell>
  );
}
