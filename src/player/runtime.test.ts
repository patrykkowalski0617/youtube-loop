import { afterEach, expect, it } from "vitest";

import { runtime, videoTime } from "./runtime";

afterEach(() => {
  runtime.video = null;
});

it("knows where the video is only while there is one", () => {
  expect(videoTime()).toBeNull();
  runtime.video = { currentTime: 0 } as HTMLVideoElement;
  expect(videoTime()).toBe(0);
});
