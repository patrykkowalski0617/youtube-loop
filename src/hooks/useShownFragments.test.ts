// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { cleanup, renderHook } from "@testing-library/react";

import { isDraftFragment } from "../core";
import { updateSettings } from "../player";
import { clearSelection, selectGroup } from "../store";
import { installChromeMock, uninstallChromeMock } from "../testing/chromeMock";

import { useShownFragments } from "./useShownFragments";

const FIRST = { id: "first", start: 1, end: 2, comment: "" };
const SECOND = { id: "second", start: 3, end: 4, comment: "" };

const showsDraft = (): boolean =>
  renderHook(() => useShownFragments()).result.current.some(isDraftFragment);

describe("useShownFragments", () => {
  beforeEach(() => {
    installChromeMock();
    updateSettings({ fragments: [FIRST, SECOND], start: FIRST.start, end: SECOND.end });
  });

  afterEach(() => {
    cleanup();
    clearSelection();
    uninstallChromeMock();
  });

  it("offers an unsaved range as a draft", () => {
    expect(showsDraft()).toBe(true);
  });

  it("offers no draft while that range is a looped group", () => {
    selectGroup({ anchorId: FIRST.id, targetId: SECOND.id });
    expect(showsDraft()).toBe(false);
  });
});
