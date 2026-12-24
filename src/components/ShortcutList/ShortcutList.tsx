import { Fragment } from "react";

import { type KeyChord, type ShortcutCode, SHORTCUTS } from "@/core";
import { useTranslation } from "@/hooks";
import { type Dictionary } from "@/i18n";
import { StatSection } from "../StatSection";

import "./ShortcutList.css";

const CHORD_JOINER = "+";
const JOIN_CLASS = "ytloop-shortcut-join";

function chordNames(t: Dictionary, chord: KeyChord): string[] {
  const keyNames: Record<ShortcutCode, string> = t.shortcuts.keys;
  return [
    ...(chord.ctrl ? [t.shortcuts.ctrl] : []),
    ...(chord.shift ? [t.shortcuts.shift] : []),
    keyNames[chord.code],
  ];
}

function Joined({ items, joiner }: { items: string[]; joiner: string }) {
  return items.map((name, i) => (
    <Fragment key={name + String(i)}>
      {i > 0 ? <span className={JOIN_CLASS}>{joiner}</span> : null}
      <kbd className="ytloop-shortcut-key">{name}</kbd>
    </Fragment>
  ));
}

export function ShortcutList() {
  const t = useTranslation();
  return (
    <StatSection heading={t.shortcuts.heading} hint={t.shortcuts.hint}>
      <ul className="ytloop-shortcut-list">
        {SHORTCUTS.map((shortcut) => (
          <li key={shortcut.action} className="ytloop-shortcut-row">
            <span className="ytloop-shortcut-keys">
              {shortcut.chords.map((chord, i) => (
                <Fragment key={chord.code + String(i)}>
                  {i > 0 ? <span className={JOIN_CLASS}>{t.shortcuts.or}</span> : null}
                  <Joined items={chordNames(t, chord)} joiner={CHORD_JOINER} />
                </Fragment>
              ))}
            </span>
            <span className="ytloop-shortcut-action">{t.shortcuts.actions[shortcut.action]}</span>
          </li>
        ))}
      </ul>
    </StatSection>
  );
}
