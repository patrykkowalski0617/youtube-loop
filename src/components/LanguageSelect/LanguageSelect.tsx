import { type KeyboardEvent, useLayoutEffect, useRef, useState } from "react";

import { ESCAPE_KEY, GLOBE_SVG } from "@/components/ui";
import { steppedIndex } from "@/core";
import { useLanguage, useTranslation } from "@/hooks";
import { type Language, LANGUAGE_LABELS, LANGUAGES } from "@/i18n";
import { setAppLanguage } from "@/player";

const FIELD_CLASS = "ytloop-setting-field";
const OPEN_FIELD_CLASS = `${FIELD_CLASS} open`;
const OPTION_CLASS = "ytloop-lang-option";
const SELECTED_OPTION_CLASS = `${OPTION_CLASS} selected`;
const FLIP_CLASS = "up";
const VIEWPORT_PADDING_PX = 8;
const STEPS: Partial<Record<string, number>> = { ArrowDown: 1, ArrowUp: -1 };
const CLOSING_KEYS = new Set([ESCAPE_KEY, "Tab"]);

const optionsOf = (menu: HTMLElement): HTMLButtonElement[] => [
  ...menu.querySelectorAll<HTMLButtonElement>(`.${OPTION_CLASS}`),
];

function focusStep(menu: HTMLElement, from: EventTarget, step: number): void {
  const list = optionsOf(menu);
  const index = list.findIndex((option) => option === from);
  list[steppedIndex(index, step, list.length)]?.focus();
}

const GLOBE_ICON = { __html: GLOBE_SVG };

export function LanguageSelect() {
  const t = useTranslation();
  const active = useLanguage();
  const [open, setOpen] = useState(false);
  const fieldRef = useRef<HTMLDivElement>(null);
  const rowRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const field = fieldRef.current;
    const menu = menuRef.current;
    if (!open || !field || !menu) return;
    const overflows =
      menu.getBoundingClientRect().bottom > window.innerHeight - VIEWPORT_PADDING_PX;
    field.classList.toggle(FLIP_CLASS, overflows);
    const options = optionsOf(menu);
    (options.find((option) => option.lang === active) ?? options[0])?.focus();
  }, [open, active]);
  const pick = (code: Language): void => {
    setOpen(false);
    setAppLanguage(code);
  };
  const onRowKey = (e: KeyboardEvent): void => {
    if (STEPS[e.key] == null) return;
    e.preventDefault();
    setOpen(true);
  };
  const onMenuKey = (e: KeyboardEvent<HTMLDivElement>): void => {
    if (CLOSING_KEYS.has(e.key)) {
      setOpen(false);
      rowRef.current?.focus();
      return;
    }
    const step = STEPS[e.key];
    if (step == null) return;
    e.preventDefault();
    focusStep(e.currentTarget, e.target, step);
  };
  return (
    <div ref={fieldRef} className={open ? OPEN_FIELD_CLASS : FIELD_CLASS}>
      <button
        ref={rowRef}
        type="button"
        className="ytloop-setting-row"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={t.settings.languageLabel}
        title={t.settings.languageTitle}
        onClick={() => {
          setOpen(!open);
        }}
        onKeyDown={onRowKey}
      >
        <span
          className="ytloop-setting-glyph"
          aria-hidden="true"
          dangerouslySetInnerHTML={GLOBE_ICON}
        />
        <span className="ytloop-setting-label">{t.settings.languageLabel}</span>
        <span className="ytloop-setting-value" lang={active}>
          {LANGUAGE_LABELS[active]}
        </span>
        <span className="ytloop-setting-chevron">{t.settings.chevron}</span>
      </button>
      <div
        ref={menuRef}
        className="ytloop-lang-menu"
        role="listbox"
        hidden={!open}
        aria-label={t.settings.languageMenu}
        onKeyDown={onMenuKey}
      >
        {LANGUAGES.map((code) => (
          <button
            key={code}
            type="button"
            role="option"
            aria-selected={code === active}
            lang={code}
            className={code === active ? SELECTED_OPTION_CLASS : OPTION_CLASS}
            onClick={() => {
              pick(code);
            }}
          >
            {LANGUAGE_LABELS[code]}
            {code === active ? <span className="ytloop-lang-check">{t.settings.check}</span> : null}
          </button>
        ))}
      </div>
    </div>
  );
}
