// @vitest-environment jsdom
import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import { TAP_REPLY, TAP_REQUEST, type TapReply } from "./protocol";

const MEGABYTE = 1024 * 1024;

class FakeBuffer {
  appendBuffer = vi.fn();
}

class FakeMediaSource {
  addSourceBuffer(): FakeBuffer {
    return new FakeBuffer();
  }
}

let urls = 0;

const openVideo = () => {
  const source = new MediaSource();
  const url = URL.createObjectURL(source);
  document.body.innerHTML = `<div id="movie_player"><video src="${url}"></video></div>`;
  return source;
};

const ask = async (): Promise<TapReply> => {
  const post = vi.spyOn(window, "postMessage").mockImplementation(() => undefined);
  window.dispatchEvent(
    new MessageEvent("message", { data: { type: TAP_REQUEST }, source: window }),
  );
  await Promise.resolve();
  const reply = post.mock.calls[0]?.[0] as TapReply;
  post.mockRestore();
  return reply;
};

beforeAll(async () => {
  vi.stubGlobal("MediaSource", FakeMediaSource);
  URL.createObjectURL = () => `blob:tap-${urls++}`;
  await import("./beatAudioTap.iife");
});

beforeEach(() => {
  document.body.innerHTML = "";
});

describe("audio tap", () => {
  it("hands over the audio of the playing video, in order and without the picture", async () => {
    const source = openVideo();
    const sound = source.addSourceBuffer("audio/webm");
    source.addSourceBuffer("video/webm").appendBuffer(new Uint8Array([9]));
    sound.appendBuffer(new Uint8Array([1, 2]));
    sound.appendBuffer(new Uint8Array([3]).buffer);
    const reply = await ask();
    expect(reply).toMatchObject({ type: TAP_REPLY, complete: true });
    expect([...new Uint8Array(reply.bytes)]).toEqual([1, 2, 3]);
  });

  it("hands over the audio of the video on the page, not of the one before it", async () => {
    openVideo()
      .addSourceBuffer("audio/webm")
      .appendBuffer(new Uint8Array([1]));
    openVideo()
      .addSourceBuffer("audio/webm")
      .appendBuffer(new Uint8Array([2]));
    expect([...new Uint8Array((await ask()).bytes)]).toEqual([2]);
  });

  it("says so when it could not keep the whole recording", async () => {
    const sound = openVideo().addSourceBuffer("audio/webm");
    const chunk = new Uint8Array(50 * MEGABYTE);
    for (let i = 0; i < 5; i++) sound.appendBuffer(chunk);
    expect((await ask()).complete).toBe(false);
  });
});
