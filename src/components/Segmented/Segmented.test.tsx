// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";

import { act, cleanup, render } from "@testing-library/react";

import { SEGMENTED_CLASS, SEGMENTED_OPTION_CLASS } from "./helpers";
import { Segmented } from "./Segmented";

const EXTRA_CLASS = "ytloop-tabs";
const TITLE = "Pick the second";
const ignorePick = (): void => undefined;
const choices = [
  { value: "a", label: "First" },
  { value: "b", label: "Second", title: TITLE },
];

const group = (): HTMLElement => {
  const node = document.querySelector<HTMLElement>(`.${SEGMENTED_CLASS}`);
  if (!node) throw new Error("no group");
  return node;
};

const options = (): HTMLElement[] => [
  ...document.querySelectorAll<HTMLElement>(`.${SEGMENTED_OPTION_CLASS}`),
];

describe("Segmented", () => {
  afterEach(() => {
    cleanup();
  });

  it("uses the shared classes so every switch looks the same", () => {
    render(<Segmented choices={choices} current="a" onPick={ignorePick} className={EXTRA_CLASS} />);
    expect(group().classList.contains(EXTRA_CLASS)).toBe(true);
    expect(options()).toHaveLength(choices.length);
  });

  it("marks only the current choice as selected and carries its title", () => {
    render(<Segmented choices={choices} current="b" onPick={ignorePick} />);
    expect(options().map((o) => o.classList.contains("selected"))).toEqual([false, true]);
    expect(options()[1]?.title).toBe(TITLE);
  });

  it("reports the picked value", () => {
    let picked = "";
    render(
      <Segmented
        choices={choices}
        current="a"
        onPick={(value) => {
          picked = value;
        }}
      />,
    );
    act(() => {
      options()[1]?.click();
    });
    expect(picked).toBe("b");
  });
});
