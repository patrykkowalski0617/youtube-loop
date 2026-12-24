import { PERCENT } from "@/core";

export interface BarRow {
  label: string;
  value: string;
  share: number;
  note?: string;
  accent?: boolean;
}

const FILL_CLASS = "ytloop-bar-fill";
const ACCENT_FILL_CLASS = `${FILL_CLASS} accent`;

export function BarList({ rows }: { rows: BarRow[] }) {
  return (
    <div className="ytloop-bar-list">
      {rows.map((row, i) => (
        <div key={row.label + String(i)} className="ytloop-bar-row">
          <span className="ytloop-bar-label">{row.label}</span>
          <div className="ytloop-bar-track">
            <div
              className={row.accent ? ACCENT_FILL_CLASS : FILL_CLASS}
              style={{ width: `${String(row.share * PERCENT)}%` }}
            />
          </div>
          <span className="ytloop-bar-value">{row.value}</span>
          {row.note ? <span className="ytloop-bar-note">{row.note}</span> : null}
        </div>
      ))}
    </div>
  );
}
