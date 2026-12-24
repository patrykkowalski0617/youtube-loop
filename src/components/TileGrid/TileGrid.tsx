import { STAT_HINT_CLASS } from "../StatSection";

interface TileText {
  label: string;
  hint: string;
}

interface Tile {
  text: TileText;
  value: string;
}

export const tile = (text: TileText, value: string): Tile => ({ text, value });

export function TileGrid({ tiles }: { tiles: Tile[] }) {
  return (
    <div className="ytloop-stat-grid">
      {tiles.map((item) => (
        <div key={item.text.label} className="ytloop-stat-tile">
          <span className="ytloop-stat-label">{item.text.label}</span>
          <strong className="ytloop-stat-value">{item.value}</strong>
          <span className={STAT_HINT_CLASS}>{item.text.hint}</span>
        </div>
      ))}
    </div>
  );
}
