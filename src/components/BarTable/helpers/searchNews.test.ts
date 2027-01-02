import { describe, expect, it } from "vitest";

import { t } from "@/i18n";

import { searchNews } from "./searchNews";

describe("searchNews", () => {
  it("says why a search failed", () => {
    expect(searchNews(t, { kind: "failed", reason: "ad" })).toBe(t.bars.failure.ad);
  });

  it("has nothing to say of any other", () => {
    expect(searchNews(t, { kind: "idle" })).toBeNull();
    expect(searchNews(t, { kind: "stopped" })).toBeNull();
  });
});
