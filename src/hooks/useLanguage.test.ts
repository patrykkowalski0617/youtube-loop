// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";

import { act, cleanup, renderHook } from "@testing-library/react";

import { setLanguage } from "@/i18n";

import { useLanguage } from "./useLanguage";

describe("useLanguage", () => {
  afterEach(() => {
    cleanup();
    setLanguage("en");
  });

  it("follows the chosen language", () => {
    const { result } = renderHook(useLanguage);
    expect(result.current).toBe("en");

    act(() => {
      setLanguage("pl");
    });
    expect(result.current).toBe("pl");
  });
});
