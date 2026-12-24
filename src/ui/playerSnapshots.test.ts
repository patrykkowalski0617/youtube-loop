// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { defaultVideoSettings, normalizeFragments } from "../core";
import { runtime, setPlayerState } from "../player";
import { setHovered } from "../store";
import { installChromeMock, uninstallChromeMock } from "../testing/chromeMock";
import { normalizedTree } from "../testing/domTree";

import { removeTimeline, updateTimeline, watchTimelineSelection } from "./timeline";

const DURATION = 200;
const START = 50;
const END = 150;
const PARENT = { id: "parent", start: 0, end: 100, comment: "chorus" };
const SUB = { id: "sub", start: 20, end: 30, comment: "" };
const LATER = { id: "later", start: 120, end: 140, comment: "" };
const PLAYER_RECT = { left: 0, top: 0, right: 640, bottom: 360, width: 640, height: 360 };
const BAR_RECT = { left: 12, top: 330, right: 628, bottom: 335, width: 616, height: 5 };

const golden = (name: string): string => `../testing/golden/${name}.tree`;

function stubRect(el: Element, rect: Partial<DOMRect>): void {
  el.getBoundingClientRect = () => ({ ...rect, x: 0, y: 0, toJSON: () => ({}) }) as DOMRect;
}

function player(): HTMLElement {
  const node = document.getElementById("movie_player");
  if (!node) throw new Error("no player");
  return node;
}

let stopWatching: () => void = () => undefined;

describe("player surface snapshots", () => {
  beforeEach(() => {
    stopWatching = watchTimelineSelection();
    installChromeMock();
    document.body.innerHTML =
      '<div id="movie_player"><div class="ytp-progress-bar"></div><div class="ytp-right-controls"></div></div>';
    stubRect(player(), PLAYER_RECT);
    const bar = player().querySelector(".ytp-progress-bar");
    if (bar) stubRect(bar, BAR_RECT);
    setPlayerState({ videoId: "video" });
    runtime.video = { duration: DURATION } as HTMLVideoElement;
    setPlayerState({
      settings: {
        ...defaultVideoSettings(),
        enabled: true,
        start: START,
        end: END,
        fragments: normalizeFragments([PARENT, SUB, LATER]),
      },
    });
  });

  afterEach(() => {
    stopWatching();
    setHovered(null);
    removeTimeline();
    runtime.video = null;
    uninstallChromeMock();
  });

  it("timeline strip with nested fragments, one hovered", async () => {
    updateTimeline();
    setHovered(SUB.id);
    await expect(normalizedTree(player())).toMatchFileSnapshot(golden("timelineStrip"));
  });
});
