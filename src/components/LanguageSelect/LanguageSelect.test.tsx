// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { StrictMode } from "react";

import { act, cleanup, render } from "@testing-library/react";

import { currentLanguage, setLanguage } from "@/i18n";
import { installChromeMock, uninstallChromeMock } from "@/testing/chromeMock";

import { LanguageSelect } from "./LanguageSelect";

const MENU_HEIGHT_PX = 120;

function need(selector: string): HTMLElement {
  const node = document.querySelector<HTMLElement>(selector);
  if (!node) throw new Error(`Missing element: ${selector}`);
  return node;
}

const field = (): HTMLElement => need(".ytloop-setting-field");

const row = (): HTMLElement => need(".ytloop-setting-row");

const menu = (): HTMLElement => need(".ytloop-lang-menu");

const options = (): HTMLButtonElement[] => [
  ...document.querySelectorAll<HTMLButtonElement>(".ytloop-lang-option"),
];

const option = (index: number): HTMLButtonElement => {
  const node = options()[index];
  if (!node) throw new Error(`no option ${String(index)}`);
  return node;
};

const press = (node: Element, key: string): void => {
  act(() => {
    node.dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true }));
  });
};

const click = (node: HTMLElement): void => {
  act(() => {
    node.click();
  });
};

describe("LanguageSelect", () => {
  beforeEach(() => {
    installChromeMock();
    setLanguage("en");
    render(
      <StrictMode>
        <LanguageSelect />
      </StrictMode>,
    );
  });

  afterEach(() => {
    cleanup();
    setLanguage("en");
    uninstallChromeMock();
  });

  it("names the setting and shows the active language in its own tongue", () => {
    expect(row().getAttribute("aria-label")).toBe("Language");
    expect(document.querySelector(".ytloop-setting-value")?.textContent).toBe("English");
  });

  it("keeps the list shut until the row is used", () => {
    expect(menu().hidden).toBe(true);
    expect(row().getAttribute("aria-expanded")).toBe("false");
  });

  it("opens the list on a click and closes it on a second one", () => {
    click(row());
    expect(menu().hidden).toBe(false);
    expect(row().getAttribute("aria-expanded")).toBe("true");
    expect(field().classList.contains("open")).toBe(true);
    click(row());
    expect(menu().hidden).toBe(true);
    expect(field().classList.contains("open")).toBe(false);
  });

  it("offers every language in its own tongue and marks the active one", () => {
    click(row());
    expect(options().map((o) => o.lang)).toEqual(["en", "pl"]);
    expect(option(0).getAttribute("aria-selected")).toBe("true");
    expect(option(1).getAttribute("aria-selected")).toBe("false");
    expect(option(0).textContent).toContain("English");
  });

  it("applies the language picked and shuts the list", () => {
    click(row());
    click(option(1));
    expect(currentLanguage()).toBe("pl");
    expect(menu().hidden).toBe(true);
    expect(document.querySelector(".ytloop-setting-value")?.textContent).toBe("Polski");
  });

  it("opens on an arrow key and puts focus on the active language", () => {
    press(row(), "ArrowDown");
    expect(menu().hidden).toBe(false);
    expect(document.activeElement).toBe(option(0));
  });

  it("stays shut on keys other than the arrows", () => {
    press(row(), "a");
    expect(menu().hidden).toBe(true);
  });

  it("puts focus on the active language even when it is not the first", () => {
    act(() => {
      setLanguage("pl");
    });
    press(row(), "ArrowDown");
    expect(document.activeElement).toBe(option(1));
  });

  it("walks the list with the arrow keys and wraps around", () => {
    press(row(), "ArrowDown");
    press(option(0), "ArrowDown");
    expect(document.activeElement).toBe(option(1));
    press(option(1), "ArrowDown");
    expect(document.activeElement).toBe(option(0));
    press(option(0), "ArrowUp");
    expect(document.activeElement).toBe(option(1));
  });

  it("closes on escape and hands focus back to the row", () => {
    press(row(), "ArrowDown");
    press(option(0), "Escape");
    expect(menu().hidden).toBe(true);
    expect(document.activeElement).toBe(row());
  });

  it("opens upwards when the list would run off the bottom of the window", () => {
    menu().getBoundingClientRect = () =>
      ({ bottom: window.innerHeight + MENU_HEIGHT_PX }) as DOMRect;
    click(row());
    expect(field().classList.contains("up")).toBe(true);
    click(row());
    expect(field().classList.contains("up")).toBe(false);
  });
});
