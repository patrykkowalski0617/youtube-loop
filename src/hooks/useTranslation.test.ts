// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";

import { act, cleanup, renderHook } from "@testing-library/react";

import { setLanguage } from "@/i18n";

import { useTranslation } from "./useTranslation";

describe("useTranslation", () => {
  afterEach(() => {
    cleanup();
    setLanguage("en");
  });

  it("draws the component again in the new language", () => {
    const { result } = renderHook(() => useTranslation().fragments.editNoteOnBar);
    const english = result.current;

    act(() => {
      setLanguage("pl");
    });

    expect(result.current).not.toBe(english);
  });
});
