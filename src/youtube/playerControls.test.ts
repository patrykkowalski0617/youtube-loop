// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from "vitest";

import { revealPlayerControls } from "./playerControls";

const REVEAL_CLASS = "ytloop-reveal-controls";

describe("revealPlayerControls", () => {
  beforeEach(() => {
    document.body.innerHTML = '<div id="movie_player"></div>';
  });

  const player = (): HTMLElement | null => document.getElementById("movie_player");

  it("marks the player so its control bar stays visible", () => {
    revealPlayerControls(true);
    expect(player()?.classList.contains(REVEAL_CLASS)).toBe(true);
  });

  it("lets the control bar hide again", () => {
    revealPlayerControls(true);
    revealPlayerControls(false);
    expect(player()?.classList.contains(REVEAL_CLASS)).toBe(false);
  });

  it("does nothing when there is no player", () => {
    document.body.innerHTML = "";
    expect(() => {
      revealPlayerControls(true);
    }).not.toThrow();
  });
});
