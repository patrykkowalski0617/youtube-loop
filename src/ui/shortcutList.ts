import { type KeyChord, type ShortcutCode, SHORTCUTS } from "../core";
import { t } from "../i18n";

import { el } from "./dom";
import { statSection } from "./statTiles";

const LIST_CLASS = "ytloop-shortcut-list";
const ROW_CLASS = "ytloop-shortcut-row";
const KEYS_CLASS = "ytloop-shortcut-keys";
const KEY_CLASS = "ytloop-shortcut-key";
const JOIN_CLASS = "ytloop-shortcut-join";
const ACTION_CLASS = "ytloop-shortcut-action";
const CHORD_JOINER = "+";

function chordNodes(chord: KeyChord): HTMLElement[] {
  const keyNames: Record<ShortcutCode, string> = t.shortcuts.keys;
  const names = [
    ...(chord.ctrl ? [t.shortcuts.ctrl] : []),
    ...(chord.shift ? [t.shortcuts.shift] : []),
    keyNames[chord.code],
  ];
  return names.flatMap((name, i) => [
    ...(i > 0 ? [el("span", JOIN_CLASS, CHORD_JOINER)] : []),
    el("kbd", KEY_CLASS, name),
  ]);
}

function keysNode(chords: readonly KeyChord[]): HTMLElement {
  const keys = el("span", KEYS_CLASS);
  chords.forEach((chord, i) => {
    if (i > 0) keys.append(el("span", JOIN_CLASS, t.shortcuts.or));
    keys.append(...chordNodes(chord));
  });
  return keys;
}

export function shortcutSection(): HTMLElement {
  const list = el("ul", LIST_CLASS);
  for (const shortcut of SHORTCUTS) {
    const row = el("li", ROW_CLASS);
    row.append(
      keysNode(shortcut.chords),
      el("span", ACTION_CLASS, t.shortcuts.actions[shortcut.action]),
    );
    list.append(row);
  }
  return statSection(t.shortcuts.heading, list, t.shortcuts.hint);
}
