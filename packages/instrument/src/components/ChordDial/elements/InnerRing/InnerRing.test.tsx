import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";

import { chordDialHarness } from "#test/chordDialHarness";
import { InnerRing } from "./InnerRing";

const faceClass = (note: string) => screen.getByText(note).className;

const renderRing = (mode: "ionian" | "aeolian") => {
  const dial = chordDialHarness({ mode });
  return render(<InnerRing />, { wrapper: dial.wrapper });
};

describe("InnerRing", () => {
  it("marks the root of the mode it is handed", () => {
    const ionian = renderRing("ionian");
    const ionianRoot = faceClass("C");
    const ionianOther = faceClass("A");
    ionian.unmount();

    renderRing("aeolian");

    expect(ionianRoot).not.toBe(ionianOther);
    expect(faceClass("A")).toBe(ionianRoot);
    expect(faceClass("C")).toBe(ionianOther);
  });
});
