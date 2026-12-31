import { describe, expect, it } from "vitest";
import { render } from "@testing-library/react";

import { harnessController } from "#test/fretboardHarness";

import { GuitarFretboard } from "./GuitarFretboard";
import type { FretboardLook } from "./types";

function Board(look: FretboardLook) {
  return (
    <GuitarFretboard
      controller={harnessController}
      state={{
        unifiedMusicKeysDataKey: "C",
        baseChordDataKey: null,
        guitarShapeDataKey: null,
        semitoneOffsetFromMajorRoot: null,
      }}
      range={{ start: 7, end: 12 }}
      {...look}
    />
  );
}

const boardRoot = (container: HTMLElement) =>
  container.firstElementChild as HTMLElement;

describe("GuitarFretboard", () => {
  it("sets the overridden colours and the wood texture on its root", () => {
    const { container } = render(
      <Board
        theme={{ wood: { base: "red" }, instrument: "blue" }}
        woodTexture="chrome-extension://abc/wood.webp"
      />,
    );
    const { style } = boardRoot(container);

    expect(style.getPropertyValue("--fretboard-wood-base")).toBe("red");
    expect(style.getPropertyValue("--fretboard-instrument")).toBe("blue");
    expect(style.getPropertyValue("--fretboard-texture-wood")).toBe(
      'url("chrome-extension://abc/wood.webp")',
    );
  });

  it("sets nothing when it is given no look", () => {
    const { container } = render(<Board />);

    expect(boardRoot(container).getAttribute("style")).toBeNull();
  });
});
