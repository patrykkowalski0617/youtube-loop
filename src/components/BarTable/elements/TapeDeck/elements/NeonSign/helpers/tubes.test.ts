import { describe, expect, it } from "vitest";

import { en } from "@/i18n/en";
import { pl } from "@/i18n/pl";

import { bentTubes } from "./tubes";

const ROOM_BETWEEN_REELS = 185;

describe("bentTubes", () => {
  it.each([en.bars.sign, pl.bars.sign])("has a tube for every letter of %s", (sign) => {
    expect(bentTubes(sign).tubes).toHaveLength(sign.replaceAll(" ", "").length);
    expect(bentTubes(sign).tubes).toHaveLength(sign.replaceAll(" ", "").length);
  });

  it.each([en.bars.sign, pl.bars.sign])("fits %s between the reels", (sign) => {
    expect(bentTubes(sign).width).toBeLessThan(ROOM_BETWEEN_REELS);
  });
});
