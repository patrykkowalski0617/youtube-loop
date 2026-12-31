import { describe, expect, it } from "vitest";

import { fretboardThemeStyle } from "./fretboardThemeStyle";

describe("fretboardThemeStyle", () => {
  it("gives no style when nothing is overridden", () => {
    expect(fretboardThemeStyle({})).toBeUndefined();
    expect(fretboardThemeStyle({ theme: {} })).toBeUndefined();
  });

  it("puts the overridden colours and the quoted texture in one style", () => {
    expect(
      fretboardThemeStyle({
        theme: { shared: { accent: "gold" } },
        woodTexture: "/wood (dark).webp",
      }),
    ).toEqual({
      "--fretboard-shared-accent": "gold",
      "--fretboard-texture-wood": 'url("/wood (dark).webp")',
    });
  });
});
