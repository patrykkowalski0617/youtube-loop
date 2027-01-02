import { describe, expect, it } from "vitest";

import { FACE } from "./face";
import { placeOf } from "./place";

describe("placeOf", () => {
  it("gives the box around a round part as shares of the face", () => {
    const radius = FACE.width / 10;
    expect(placeOf({ x: FACE.width / 2, y: FACE.height / 2, radius })).toEqual({
      left: "40%",
      top: `${50 - (radius / FACE.height) * 100}%`,
      width: "20%",
    });
  });
});
