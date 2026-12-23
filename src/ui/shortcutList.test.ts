// @vitest-environment jsdom
import { describe, expect, it } from "vitest";

import { SHORTCUTS } from "../core";
import { t } from "../i18n";

import { shortcutSection } from "./shortcutList";

const rows = (): HTMLElement[] => [...shortcutSection().querySelectorAll<HTMLElement>("li")];
const keysOf = (row: HTMLElement): string[] =>
  [...row.querySelectorAll("kbd")].map((key) => key.textContent);

describe("shortcutSection", () => {
  it("lists every shortcut with its description, in order", () => {
    const listed = rows().map((row) => row.lastElementChild?.textContent);
    expect(listed).toEqual(SHORTCUTS.map((s) => t.shortcuts.actions[s.action]));
  });

  it("spells out modifiers and every alternative chord", () => {
    const redo = rows()[SHORTCUTS.findIndex((s) => s.action === "redo")];
    expect(redo && keysOf(redo)).toEqual([
      t.shortcuts.ctrl,
      t.shortcuts.shift,
      t.shortcuts.keys.KeyZ,
      t.shortcuts.ctrl,
      t.shortcuts.keys.KeyY,
    ]);
    expect(redo?.textContent).toContain(t.shortcuts.or);
  });

  it("names the space bar in words", () => {
    const [space] = rows();
    expect(space && keysOf(space)).toEqual([t.shortcuts.keys.Space]);
  });
});
