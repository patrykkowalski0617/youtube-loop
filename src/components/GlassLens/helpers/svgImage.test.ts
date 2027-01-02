import { describe, expect, it } from "vitest";

import { svgUrl } from "./svgImage";

describe("svgUrl", () => {
  it("packs the parts into one picture that a stylesheet can point at", () => {
    const url = svgUrl(10, 20, ['<g fill="url(#a)"/>', "<b/>"]);
    const [type, picture = ""] = url.split(",", 2);
    expect(type).toBe("data:image/svg+xml");
    expect(picture).not.toMatch(/[#"<]/);
    expect(decodeURIComponent(picture)).toBe(
      '<svg xmlns="http://www.w3.org/2000/svg" width="10" height="20"><g fill="url(#a)"/><b/></svg>',
    );
  });
});
