// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { StrictMode } from "react";

import { act, cleanup, fireEvent, render } from "@testing-library/react";

import { defaultVideoSettings, type SavedEntry } from "@/core";
import { playerState, setPlayerState, updateSettings } from "@/player";
import { SAVED_LIST_KEY, TAGS_KEY, videoSettingsKey } from "@/storage";
import { type ChromeMock, installChromeMock, uninstallChromeMock } from "@/testing/chromeMock";
import { flushAsync } from "@/testing/flush";

import { SavedTags } from "./SavedTags";

const VIDEO_ID = "tagged-video";
const OTHER_ID = "other-video";
const TAG = "jazz";
const KNOWN_TAG = "blues";
const RENAMED_TAG = "delta blues";
const KNOWN_HUE = 120;
const ENTER_KEY = "Enter";
const ESCAPE_KEY = "Escape";

const entry = (videoId: string, tags: string[]): SavedEntry => ({
  ...defaultVideoSettings(),
  tags,
  videoId,
  title: videoId,
  savedAt: 0,
});

const savedTags = (mock: ChromeMock, videoId: string): string[] | undefined =>
  (mock.store[SAVED_LIST_KEY] as SavedEntry[]).find((e) => e.videoId === videoId)?.tags;

const row = (): HTMLElement => {
  const node = document.querySelector<HTMLElement>(".ytloop-saved-tags");
  if (!node) throw new Error("no tag row");
  return node;
};

const chips = (): (string | null)[] =>
  [...row().querySelectorAll(".ytloop-tag")].map((chip) => chip.textContent);

const input = (selector: string): HTMLInputElement => {
  const node = row().querySelector(selector);
  if (!(node instanceof HTMLInputElement)) throw new Error(`Missing ${selector}`);
  return node;
};

const settle = async (): Promise<void> => {
  await act(async () => {
    await flushAsync();
  });
};

function renderRow(names: string[]): void {
  render(
    <StrictMode>
      <SavedTags videoId={VIDEO_ID} names={names} />
    </StrictMode>,
  );
}

const openEditor = (): HTMLInputElement => {
  act(() => {
    row().querySelector<HTMLElement>(".ytloop-tag-add")?.click();
  });
  return input(".ytloop-tag-input");
};

const press = (node: HTMLElement, key: string): void => {
  act(() => {
    node.dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true }));
  });
};

let mock: ChromeMock;

describe("SavedTags", () => {
  beforeEach(() => {
    mock = installChromeMock({
      [SAVED_LIST_KEY]: [entry(VIDEO_ID, []), entry(OTHER_ID, [])],
      [TAGS_KEY]: [{ name: KNOWN_TAG, hue: KNOWN_HUE }],
    });
    setPlayerState({
      videoId: OTHER_ID,
      tags: [{ name: KNOWN_TAG, hue: KNOWN_HUE }],
      settings: defaultVideoSettings(),
    });
  });

  afterEach(() => {
    cleanup();
    uninstallChromeMock();
  });

  it("offers the add chip as the last chip in the row, painted in the tag's hue", () => {
    renderRow([KNOWN_TAG]);
    expect(chips()).toEqual([`${KNOWN_TAG}✕`, "+ Tag"]);
    expect(row().lastElementChild?.classList.contains("ytloop-tag-add")).toBe(true);
    const chip = row().querySelector<HTMLElement>(".ytloop-tag");
    expect(chip?.style.getPropertyValue("--ytloop-tag-hue")).toBe(String(KNOWN_HUE));
  });

  it("puts a typed tag on that video, not on the one being watched", async () => {
    renderRow([]);
    const field = openEditor();
    expect(document.activeElement).toBe(field);
    field.value = TAG;
    press(field, ENTER_KEY);
    await settle();

    expect(savedTags(mock, VIDEO_ID)).toEqual([TAG]);
    expect(savedTags(mock, OTHER_ID)).toEqual([]);
    expect(playerState().settings.tags).toEqual([]);
    expect((mock.store[videoSettingsKey(VIDEO_ID)] as { tags: string[] }).tags).toEqual([TAG]);
    expect(row().querySelector(".ytloop-tag-input")).toBeNull();
  });

  it("drops the typed tag on escape", async () => {
    renderRow([]);
    const field = openEditor();
    field.value = TAG;
    press(field, ESCAPE_KEY);
    await settle();

    expect(savedTags(mock, VIDEO_ID)).toEqual([]);
    expect(row().querySelector(".ytloop-tag-add")).not.toBeNull();
  });

  it("adds a known tag from the suggestions", async () => {
    renderRow([]);
    openEditor();
    const option = row().querySelector<HTMLElement>(".ytloop-tag-option");
    expect(option?.textContent).toBe(KNOWN_TAG);
    act(() => {
      option?.dispatchEvent(new MouseEvent("mousedown", { bubbles: true, cancelable: true }));
    });
    await settle();

    expect(savedTags(mock, VIDEO_ID)).toEqual([KNOWN_TAG]);
  });

  it("narrows the suggestions to what is typed", () => {
    renderRow([]);
    const field = openEditor();
    act(() => {
      fireEvent.change(field, { target: { value: "zzz" } });
    });
    expect(row().querySelector<HTMLElement>(".ytloop-tag-options")?.hidden).toBe(true);
  });

  it("offers a tag the watched video already carries", () => {
    updateSettings({ tags: [KNOWN_TAG] });
    renderRow([]);
    openEditor();

    expect(row().querySelector(".ytloop-tag-option")?.textContent).toBe(KNOWN_TAG);
  });

  it("skips a tag the edited video already carries", () => {
    renderRow([KNOWN_TAG]);
    openEditor();

    expect(row().querySelector(".ytloop-tag-option")).toBeNull();
  });

  it("renames a tag from its chip", async () => {
    mock.store[SAVED_LIST_KEY] = [entry(VIDEO_ID, [KNOWN_TAG]), entry(OTHER_ID, [])];
    renderRow([KNOWN_TAG]);
    act(() => {
      row().querySelector<HTMLElement>(".ytloop-tag-name")?.click();
    });
    const field = input(".ytloop-tag-rename");
    expect(document.activeElement).toBe(field);
    field.value = RENAMED_TAG;
    press(field, ENTER_KEY);
    await settle();

    expect(savedTags(mock, VIDEO_ID)).toEqual([RENAMED_TAG]);
    expect(row().querySelector(".ytloop-tag-rename")).toBeNull();
  });

  it("takes a tag off that video", async () => {
    mock.store[SAVED_LIST_KEY] = [entry(VIDEO_ID, [KNOWN_TAG]), entry(OTHER_ID, [])];
    renderRow([KNOWN_TAG]);
    act(() => {
      row().querySelector<HTMLElement>(".ytloop-tag-remove")?.click();
    });
    await settle();

    expect(savedTags(mock, VIDEO_ID)).toEqual([]);
  });

  it("forgets a tag no video carries any more", async () => {
    mock.store[SAVED_LIST_KEY] = [entry(VIDEO_ID, [KNOWN_TAG]), entry(OTHER_ID, [])];
    renderRow([KNOWN_TAG]);
    act(() => {
      row().querySelector<HTMLElement>(".ytloop-tag-remove")?.click();
    });
    await settle();

    expect(playerState().tags).toEqual([]);
    expect(mock.store[TAGS_KEY]).toEqual([]);
  });

  it("keeps a tag another video still carries", async () => {
    mock.store[SAVED_LIST_KEY] = [entry(VIDEO_ID, [KNOWN_TAG]), entry(OTHER_ID, [KNOWN_TAG])];
    renderRow([KNOWN_TAG]);
    act(() => {
      row().querySelector<HTMLElement>(".ytloop-tag-remove")?.click();
    });
    await settle();

    expect(playerState().tags.map((tag) => tag.name)).toEqual([KNOWN_TAG]);
  });
});
