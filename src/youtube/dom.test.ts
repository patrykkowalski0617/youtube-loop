import { describe, expect, it } from "vitest";

import { thumbnailUrl, watchUrl } from "./dom";

const VIDEO_ID = "abc_123";

describe("watchUrl", () => {
  it("links to the video", () => {
    expect(watchUrl(VIDEO_ID)).toBe("https://www.youtube.com/watch?v=abc_123");
  });

  it("starts at the whole second before the given time", () => {
    expect(watchUrl(VIDEO_ID, 12.9)).toBe("https://www.youtube.com/watch?v=abc_123&t=12s");
  });

  it("keeps a start at zero", () => {
    expect(watchUrl(VIDEO_ID, 0)).toBe("https://www.youtube.com/watch?v=abc_123&t=0s");
  });
});

describe("thumbnailUrl", () => {
  it("points at the video's medium thumbnail", () => {
    expect(thumbnailUrl(VIDEO_ID)).toBe("https://i.ytimg.com/vi/abc_123/mqdefault.jpg");
  });
});
