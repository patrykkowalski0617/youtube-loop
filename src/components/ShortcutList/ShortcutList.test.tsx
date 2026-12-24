// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { cleanup, render } from "@testing-library/react";

import { SHORTCUTS } from "@/core";
import { t } from "@/i18n";

import { ShortcutList } from "./ShortcutList";

const rows = (): HTMLElement[] => [...document.querySelectorAll<HTMLElement>("li")];
const keysOf = (row: HTMLElement): string[] =>
  [...row.querySelectorAll("kbd")].map((key) => key.textContent);

describe("ShortcutList", () => {
  beforeEach(() => {
    render(<ShortcutList />);
  });

  afterEach(() => {
    cleanup();
  });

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

  it("heads the list and explains where the keys work", () => {
    expect(document.querySelector("h4")?.textContent).toBe(t.shortcuts.heading);
    expect(document.querySelector("p")?.textContent).toBe(t.shortcuts.hint);
  });
});
