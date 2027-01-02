// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { act } from "@testing-library/react";

import { defaultVideoSettings, emptyHistory, normalizeFragments } from "@/core";
import { setPlayerState, updateSettings } from "@/player";
import { installChromeMock, uninstallChromeMock } from "@/testing/chromeMock";
import { fragmentWindow, removeLoopControls, renderLoopControls } from "@/testing/loopControls";

const SAVED = normalizeFragments([
  { id: "a", start: 1, end: 2 },
  { id: "b", start: 30, end: 40 },
]);

const rows = (): (string | undefined)[] =>
  [...fragmentWindow().querySelectorAll<HTMLElement>(".ytloop-fragment-row")].map(
    (r) => r.dataset.id,
  );

describe("unsaved fragment in the list", () => {
  beforeEach(() => {
    installChromeMock();
    setPlayerState({
      videoId: "video",
      markHistory: emptyHistory(),
      settings: { ...defaultVideoSettings(), start: 10, end: 20, fragments: SAVED },
    });
    renderLoopControls();
  });

  afterEach(() => {
    removeLoopControls();
    setPlayerState({ videoId: null, settings: defaultVideoSettings() });
    uninstallChromeMock();
  });

  it("sits among the saved rows in time order, without controls", () => {
    expect(rows()).toEqual(["a", "draft", "b"]);
    const draft = fragmentWindow().querySelector(".ytloop-fragment-row.is-draft");
    expect(draft?.querySelectorAll("button")).toHaveLength(0);
    expect(draft?.textContent).toContain("Not saved");
  });

  it("is not counted as a fragment", () => {
    expect(fragmentWindow().querySelector("#ytloop-frag-count")?.textContent).toBe("2");
  });

  it("goes away once the marks match a saved fragment", () => {
    act(() => {
      updateSettings({ start: 30, end: 40 });
    });
    expect(rows()).toEqual(["a", "b"]);
  });
});
