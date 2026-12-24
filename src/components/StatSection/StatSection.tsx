import { type ReactNode } from "react";

export const STAT_HINT_CLASS = "ytloop-stat-hint";

interface StatSectionProps {
  heading: string;
  hint?: string;
  children: ReactNode;
}

export function StatSection({ heading, hint, children }: StatSectionProps) {
  return (
    <section className="ytloop-stat-section">
      <h4 className="ytloop-stat-heading">{heading}</h4>
      {hint ? <p className={STAT_HINT_CLASS}>{hint}</p> : null}
      {children}
    </section>
  );
}
