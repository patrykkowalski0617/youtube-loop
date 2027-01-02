import { describe, expect, it } from "vitest";

import { render } from "@testing-library/react";
import styled from "styled-components";

import { guitarColor as guitarPalette } from "#components/GuitarFretboard/colors";
import { itemAt } from "#utils";

import { COLOR_PROPERTY, PACKAGE_VARIABLES, packageRoot } from "./packageRoot";
import * as tokens from "./tokens";
import { markColor } from "./tokens";

const HOST_OR_LOCAL = new Set(["--chord-a", "--chord-b", "--device-px"]);

const readVariables = (value: unknown): string[] => {
  if (typeof value === "string")
    return [...value.matchAll(/(?<=var\()--[a-z0-9-]+/g)].map(([name]) => name);
  if (value && typeof value === "object") return Object.values(value).flatMap(readVariables);
  return [];
};

const Root = styled.div`
  ${packageRoot}
  padding: 3px;
`;

const injectedCss = () =>
  [...document.querySelectorAll("style")].map((s) => s.textContent).join("\n");

const rootClass = (): string => {
  const { container } = render(<Root />);
  return itemAt([...(container.firstElementChild as HTMLElement).classList], 1);
};

const minified = (css: string) => css.replaceAll(", ", ",");

const ruleOf = (className: string) =>
  new RegExp(`\\.${className}\\{([^}]*)\\}`).exec(injectedCss())?.[1] ?? "";

describe("packageRoot", () => {
  it("declares on its own root every variable the package draws with", () => {
    const rule = ruleOf(rootClass());

    Object.keys(PACKAGE_VARIABLES).forEach((name) => {
      expect(rule).toContain(`${name}:`);
    });
  });

  it("declares every variable its tokens read, save the ones the host or a part sets", () => {
    const read = new Set(readVariables(Object.values(tokens)));

    [...read]
      .filter((name) => !HOST_OR_LOCAL.has(name))
      .filter((name) => !/^--(fretboard|instrument-color)-/.test(name))
      .forEach((name) => {
        expect(PACKAGE_VARIABLES, name).toHaveProperty([name]);
      });
  });

  it("names the font it expects instead of inheriting the page's", () => {
    expect(ruleOf(rootClass())).toContain("font-family:var(--font)");
  });

  it("reads every semantic colour from a property the project may set, keeping today's value as the default", () => {
    const rule = ruleOf(rootClass());
    const semantic = Object.keys(PACKAGE_VARIABLES).filter(
      (name) => !/^--(c|radius)-|^--font$/.test(name),
    );

    expect(Object.values(COLOR_PROPERTY)).toHaveLength(semantic.length);
    semantic.forEach((name) => {
      expect(minified(rule)).toContain(
        minified(`${name}:var(--instrument-color-${name.slice(2)},${PACKAGE_VARIABLES[name]})`),
      );
    });
  });

  it("names its colour properties clear of the neck's palette", () => {
    Object.values(COLOR_PROPERTY).forEach((property) => {
      expect(property).toMatch(/^--instrument-color-/);
    });
    expect(Object.keys(guitarPalette)).not.toContain("color");
  });

  it("reads the font the same way", () => {
    expect(minified(ruleOf(rootClass()))).toContain(
      minified(`--font:var(--fretboard-font,${PACKAGE_VARIABLES["--font"]})`),
    );
  });

  it("resets the box model at no specificity, so every part's own rule still wins", () => {
    const className = rootClass();

    expect(injectedCss()).toContain(
      `:where(.${className}, .${className} *, .${className} *::before, .${className} *::after){box-sizing:border-box;margin:0;padding:0;`,
    );
  });

  it("leaves the chord tones to the host, which repaints them on its document", () => {
    expect(Object.keys(PACKAGE_VARIABLES)).not.toContain("--chord-a");
    expect(Object.keys(PACKAGE_VARIABLES)).not.toContain("--chord-b");
  });

  it("falls back to the chord roles where the host paints no tones", () => {
    expect(markColor.start).toBe("var(--chord-a, var(--role-tonic))");
    expect(markColor.target).toBe("var(--chord-b, var(--role-dominant))");
  });
});
