import { describe, expect, it } from "vitest";

import { createElement, type ReactNode } from "react";

import { renderHook } from "@testing-library/react";

import { dictionaries, LanguageContext } from "#i18n";

import { useTranslation } from "./useTranslation";

describe("useTranslation", () => {
  it("speaks the language around it", () => {
    const wrapper = ({ children }: { children: ReactNode }) =>
      createElement(LanguageContext.Provider, { value: "pl" }, children);

    expect(renderHook(useTranslation, { wrapper }).result.current).toBe(dictionaries.pl);
  });

  it("speaks English when nobody says otherwise", () => {
    expect(renderHook(useTranslation).result.current).toBe(dictionaries.en);
  });
});
