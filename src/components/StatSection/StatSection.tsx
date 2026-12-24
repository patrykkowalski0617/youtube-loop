import { type ReactNode } from "react";

import { STAT_HEADING_CLASS, STAT_HINT_CLASS, STAT_SECTION_CLASS } from "@/ui";

interface StatSectionProps {
  heading: string;
  hint?: string;
  children: ReactNode;
}

export function StatSection({ heading, hint, children }: StatSectionProps) {
  return (
    <section className={STAT_SECTION_CLASS}>
      <h4 className={STAT_HEADING_CLASS}>{heading}</h4>
      {hint ? <p className={STAT_HINT_CLASS}>{hint}</p> : null}
      {children}
    </section>
  );
}
