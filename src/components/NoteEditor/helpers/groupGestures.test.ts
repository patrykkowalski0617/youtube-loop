import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { defaultVideoSettings } from "@/core";
import { playerState, setPlayerState } from "@/player";
import { clearSelection, selectedGroup } from "@/store";
import { installChromeMock, uninstallChromeMock } from "@/testing/chromeMock";
import { flushAsync } from "@/testing/flush";

import { loadAlone, selectUpTo, toggleAlone } from "./groupGestures";

const fragment = (id: string, start: number, end: number) => ({ id, start, end, comment: "" });
const [a, b, c] = [fragment("a", 0, 5), fragment("b", 5, 10), fragment("c", 10, 15)] as const;
const loop = () => {
  const { start, end, enabled } = playerState().settings;
  return enabled ? [start, end] : null;
};

beforeEach(() => {
  installChromeMock();
  clearSelection();
  setPlayerState({ settings: { ...defaultVideoSettings(), fragments: [a, b, c] } });
});

afterEach(async () => {
  await flushAsync();
  clearSelection();
  setPlayerState({ settings: defaultVideoSettings() });
  uninstallChromeMock();
});

describe("fragment gestures", () => {
  it("loops a fragment and lets it go with the second click", () => {
    toggleAlone(b);
    expect(loop()).toEqual([5, 10]);
    toggleAlone(b);
    expect(loop()).toBeNull();
  });

  it("stretches the loop from the looped fragment to another, either way", () => {
    loadAlone(b);
    selectUpTo(c);
    expect(loop()).toEqual([5, 15]);
    selectUpTo(a);
    expect(loop()).toEqual([0, 10]);
    expect(selectedGroup()).toEqual({ anchorId: "b", targetId: "a" });
  });

  it("returns to the first fragment alone", () => {
    loadAlone(b);
    selectUpTo(c);
    selectUpTo(b);
    expect(loop()).toEqual([5, 10]);
    expect(selectedGroup()).toBeNull();
  });

  it("loops the fragment alone when nothing was looped", () => {
    selectUpTo(c);
    expect(loop()).toEqual([10, 15]);
  });
});
