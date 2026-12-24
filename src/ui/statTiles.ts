import { el } from "./dom";

export interface TileText {
  label: string;
  hint: string;
}

export interface Tile {
  text: TileText;
  value: string;
}

export const STAT_SECTION_CLASS = "ytloop-stat-section";
export const STAT_HEADING_CLASS = "ytloop-stat-heading";
export const STAT_HINT_CLASS = "ytloop-stat-hint";
const GRID_CLASS = "ytloop-stat-grid";
const TILE_CLASS = "ytloop-stat-tile";
const LABEL_CLASS = "ytloop-stat-label";
const VALUE_CLASS = "ytloop-stat-value";

export function statSection(heading: string, body: HTMLElement, hint?: string): HTMLElement {
  const section = el("section", STAT_SECTION_CLASS);
  section.append(el("h4", STAT_HEADING_CLASS, heading));
  if (hint) section.append(el("p", STAT_HINT_CLASS, hint));
  section.append(body);
  return section;
}

function tileNode(tile: Tile): HTMLElement {
  const node = el("div", TILE_CLASS);
  node.append(
    el("span", LABEL_CLASS, tile.text.label),
    el("strong", VALUE_CLASS, tile.value),
    el("span", STAT_HINT_CLASS, tile.text.hint),
  );
  return node;
}

export function tileGrid(tiles: Tile[]): HTMLElement {
  const grid = el("div", GRID_CLASS);
  for (const tile of tiles) grid.append(tileNode(tile));
  return grid;
}

export const tile = (text: TileText, value: string): Tile => ({ text, value });
