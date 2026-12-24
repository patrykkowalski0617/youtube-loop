import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { defaultVideoSettings, emptyHistory, normalizeFragments } from "@/core";
import { playerState, setPlayerState } from "@/player";
import { isEditingNote, setDraft, startEditing, stopEditing } from "@/store";
import { installChromeMock, uninstallChromeMock } from "@/testing/chromeMock";

import { finishNote } from "./finishNote";

const FRAGMENT = { id: "a", start: 10, end: 20, comment: "intro" };

const comment = (): string | undefined => playerState().settings.fragments[0]?.comment;

describe("finishNote", () => {
  beforeEach(() => {
    installChromeMock();
    setPlayerState({
      videoId: "video",
      fragmentHistory: emptyHistory(),
      settings: { ...defaultVideoSettings(), fragments: normalizeFragments([FRAGMENT]) },
    });
    startEditing(FRAGMENT.id, FRAGMENT.comment, "list");
    setDraft("chorus");
  });

  afterEach(() => {
    stopEditing();
    setPlayerState({ videoId: null });
    uninstallChromeMock();
  });

  it("saves the draft and leaves the editor", () => {
    finishNote(true);
    expect(comment()).toBe("chorus");
    expect(isEditingNote()).toBe(false);
  });

  it("drops the draft when not saving", () => {
    finishNote(false);
    expect(comment()).toBe("intro");
    expect(isEditingNote()).toBe(false);
  });

  it("finishes only an editor open on the surface it names", () => {
    finishNote(true, "timeline");
    expect(isEditingNote()).toBe(true);
    finishNote(true, "list");
    expect(comment()).toBe("chorus");
  });

  it("does nothing while no note is being edited", () => {
    stopEditing();
    finishNote(true);
    expect(comment()).toBe("intro");
  });
});
