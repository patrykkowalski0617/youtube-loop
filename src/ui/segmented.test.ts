// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { installChromeMock, uninstallChromeMock } from "../testing/chromeMock";

import { segmented, SEGMENTED_CLASS, SEGMENTED_OPTION_CLASS } from "./segmented";

const EXTRA_CLASS = "ytloop-tabs";
const ignorePick = (): void => undefined;
const choices = [
  { value: "a", label: "First" },
  { value: "b", label: "Second" },
];

const options = (group: HTMLElement): HTMLElement[] => [
  ...group.querySelectorAll<HTMLElement>(`.${SEGMENTED_OPTION_CLASS}`),
];

describe("segmented", () => {
  beforeEach(() => {
    installChromeMock();
  });

  afterEach(uninstallChromeMock);

  it("uses the shared classes so every switch looks the same", () => {
    const group = segmented(choices, "a", ignorePick, EXTRA_CLASS);
    expect(group.classList.contains(SEGMENTED_CLASS)).toBe(true);
    expect(group.classList.contains(EXTRA_CLASS)).toBe(true);
    expect(options(group)).toHaveLength(choices.length);
  });

  it("marks only the current choice as selected", () => {
    const group = segmented(choices, "b", ignorePick);
    expect(options(group).map((o) => o.classList.contains("selected"))).toEqual([false, true]);
  });

  it("reports the picked value", () => {
    let picked = "";
    const group = segmented(choices, "a", (value) => {
      picked = value;
    });
    options(group)[1]?.click();
    expect(picked).toBe("b");
  });
});
