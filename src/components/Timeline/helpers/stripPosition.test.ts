// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from "vitest";

import { placeStrip } from "./stripPosition";

const PLAYER_RECT = { left: 0, top: 0, right: 640, bottom: 360, width: 640, height: 360 };
const BAR_RECT = { left: 12, top: 330, right: 628, bottom: 335, width: 616, height: 5 };

function stubRect(el: Element, rect: Partial<DOMRect>): void {
  el.getBoundingClientRect = () => ({ ...rect, x: 0, y: 0, toJSON: () => ({}) }) as DOMRect;
}

let player: HTMLElement;
let strip: HTMLElement;

const progressBar = (): Element => {
  const bar = player.querySelector(".ytp-progress-bar");
  if (!bar) throw new Error("no progress bar");
  return bar;
};

describe("placeStrip", () => {
  beforeEach(() => {
    document.body.innerHTML = '<div id="movie_player"><div class="ytp-progress-bar"></div></div>';
    player = document.getElementById("movie_player") ?? document.body;
    stubRect(player, PLAYER_RECT);
    stubRect(progressBar(), BAR_RECT);
    strip = document.createElement("div");
  });

  it("lines the strip up with the progress bar", () => {
    placeStrip(strip, player);
    expect([strip.style.left, strip.style.width, strip.style.bottom]).toEqual([
      "12px",
      "616px",
      "30px",
    ]);
  });

  it("keeps the last position while the control bar is hidden and measures zero", () => {
    placeStrip(strip, player);
    stubRect(progressBar(), { ...BAR_RECT, width: 0 });
    placeStrip(strip, player);
    expect(strip.style.width).toBe("616px");
  });

  it("leaves the strip alone when the player has no progress bar", () => {
    player.innerHTML = "";
    placeStrip(strip, player);
    expect(strip.style.left).toBe("");
  });
});
