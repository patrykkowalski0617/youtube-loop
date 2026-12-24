import { afterEach, describe, expect, it } from "vitest";

import { CHART_DAYS, DEFAULT_SAVED_SORT, type Tag } from "../core";

import {
  drawerState,
  keepFilterTagsWithin,
  resetDrawer,
  setDrawerOpen,
  toggleFilterTag,
  updateDrawer,
} from "./drawer";

const JAZZ: Tag = { name: "jazz", hue: 0 };
const BLUES: Tag = { name: "blues", hue: 1 };
const RANGE = 30;

afterEach(() => {
  resetDrawer();
});

describe("drawer state", () => {
  it("starts closed on the saved tab with no filter", () => {
    expect(drawerState()).toEqual({
      open: false,
      visited: false,
      tab: "saved",
      query: "",
      sort: DEFAULT_SAVED_SORT,
      tags: [],
      scope: "video",
      range: CHART_DAYS,
    });
  });

  it("patches only what it is given", () => {
    updateDrawer({ open: true, query: "solo" });
    expect(drawerState()).toMatchObject({ open: true, query: "solo", tab: "saved" });
  });

  it("remembers that the drawer was opened once it closes again", () => {
    setDrawerOpen(true);
    setDrawerOpen(false);
    expect(drawerState()).toMatchObject({ open: false, visited: true });
  });

  it("does not count a close as a visit", () => {
    setDrawerOpen(false);
    expect(drawerState().visited).toBe(false);
  });

  it("toggles a tag in and out of the filter", () => {
    toggleFilterTag(JAZZ.name);
    toggleFilterTag(BLUES.name);
    expect(drawerState().tags).toEqual([JAZZ.name, BLUES.name]);
    toggleFilterTag(JAZZ.name);
    expect(drawerState().tags).toEqual([BLUES.name]);
  });

  it("drops filter tags that no longer exist and keeps the array when nothing goes", () => {
    toggleFilterTag(JAZZ.name);
    toggleFilterTag(BLUES.name);
    const before = drawerState().tags;
    keepFilterTagsWithin([JAZZ, BLUES]);
    expect(drawerState().tags).toBe(before);
    keepFilterTagsWithin([BLUES]);
    expect(drawerState().tags).toEqual([BLUES.name]);
  });

  it("resets everything back to the start", () => {
    updateDrawer({ open: true, tab: "stats", scope: "all", range: RANGE, query: "x" });
    toggleFilterTag(JAZZ.name);
    resetDrawer();
    expect(drawerState()).toMatchObject({ open: false, tab: "saved", tags: [], range: CHART_DAYS });
  });
});
