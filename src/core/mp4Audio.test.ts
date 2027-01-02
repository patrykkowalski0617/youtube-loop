import { describe, expect, it } from "vitest";

import { mp4Box, mp4Fragment, mp4Head } from "@/testing/streams";

import { mp4Track } from "./mp4Audio";

const joined = (...parts: number[][]): Uint8Array => Uint8Array.from(parts.flat());

describe("mp4Track", () => {
  const SCALE = 44_100;
  const head = mp4Head(SCALE);

  it("splits a stream into its head and timed fragments", () => {
    const stream = joined(head, mp4Fragment(0, [1, 2]), mp4Fragment(SCALE * 10, [3]));
    const track = mp4Track(stream);
    expect([...(track?.head ?? [])]).toEqual(head);
    expect(track?.segments.map(({ time }) => time)).toEqual([0, 10]);
    expect([...(track?.segments[0]?.bytes ?? [])]).toEqual(mp4Fragment(0, [1, 2]));
  });

  it("finds no track without a time scale or without fragments", () => {
    const noScale = joined(mp4Box("ftyp", [0, 0, 0, 0]), mp4Fragment(0, [1]));
    expect(mp4Track(noScale)).toBeNull();
    expect(mp4Track(joined(head))).toBeNull();
  });
});
