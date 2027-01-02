import { describe, expect, it } from "vitest";

import { mp4Fragment, mp4Head, webmCluster, webmHead } from "@/testing/streams";

import { audioTrackOf } from "./audioStream";

const DURATION = 60;
const joined = (...parts: number[][]): Uint8Array => Uint8Array.from(parts.flat());

describe("audioTrackOf", () => {
  const head = webmHead(DURATION);

  it("reads a WebM stream", () => {
    const track = audioTrackOf(joined(head, webmCluster(0, [1]), webmCluster(5000, [2])), DURATION);
    expect(track?.segments.map(({ time }) => time)).toEqual([0, 5]);
  });

  it("reads an MP4 stream", () => {
    const stream = joined(mp4Head(44_100), mp4Fragment(0, [1]), mp4Fragment(441_000, [2]));
    const times = audioTrackOf(stream, DURATION)?.segments.map(({ time }) => time);
    expect(times).toEqual([0, 10]);
  });

  it("leaves out a stream of another length, such as an ad", () => {
    const ad = joined(webmHead(15), webmCluster(0, [9]), webmCluster(7000, [9]));
    const song = joined(head, webmCluster(0, [1]));
    const track = audioTrackOf(joined([...ad], [...song]), DURATION);
    expect(track?.segments).toHaveLength(1);
    expect([...(track?.segments[0]?.bytes ?? [])]).toEqual(webmCluster(0, [1]));
  });

  it("finds nothing in what is not audio", () => {
    expect(audioTrackOf(new Uint8Array(100), DURATION)).toBeNull();
  });
});
