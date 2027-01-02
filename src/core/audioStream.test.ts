import { describe, expect, it } from "vitest";

import {
  ebml,
  element,
  mp4Box,
  mp4Fragment,
  mp4Head,
  webmCluster,
  webmHead,
} from "@/testing/streams";

import { audioTrackOf } from "./audioStream";

const DURATION = 60;
const joined = (...parts: number[][]): Uint8Array => Uint8Array.from(parts.flat());

describe("audioTrackOf, WebM", () => {
  const head = webmHead(DURATION);

  it("splits a stream into its head and timed segments", () => {
    const track = audioTrackOf(joined(head, webmCluster(0, [1]), webmCluster(5000, [2])), DURATION);
    expect(track?.segments.map(({ time }) => time)).toEqual([0, 5]);
    expect([...(track?.head ?? [])]).toEqual(head);
    expect([...(track?.segments[1]?.bytes ?? [])]).toEqual(webmCluster(5000, [2]));
  });

  it("puts segments in order and keeps the longer copy of one sent twice", () => {
    const stream = joined(
      head,
      webmCluster(5000, [2]),
      webmCluster(0, [1]),
      webmCluster(5000, [2, 3, 4]),
    );
    const segments = audioTrackOf(stream, DURATION)?.segments ?? [];
    expect(segments.map(({ time }) => time)).toEqual([0, 5]);
    expect([...(segments[1]?.bytes ?? [])]).toEqual(webmCluster(5000, [2, 3, 4]));
  });

  it("leaves out a stream of another length, such as an ad", () => {
    const ad = joined(webmHead(15), webmCluster(0, [9]), webmCluster(7000, [9]));
    const song = joined(head, webmCluster(0, [1]));
    const track = audioTrackOf(joined([...ad], [...song]), DURATION);
    expect(track?.segments).toHaveLength(1);
    expect([...(track?.segments[0]?.bytes ?? [])]).toEqual(webmCluster(0, [1]));
  });

  it("reads a time scale of two milliseconds", () => {
    const scaled = [...ebml(), ...element([0x2a, 0xd7, 0xb1], [0x1e, 0x84, 0x80])];
    const time = audioTrackOf(joined(scaled, webmCluster(1000, [1])), DURATION)?.segments[0]?.time;
    expect(time).toBe(2);
  });

  it("finds no track in a head alone", () => {
    expect(audioTrackOf(joined(head), DURATION)).toBeNull();
  });
});

describe("audioTrackOf, MP4", () => {
  const SCALE = 44_100;
  const head = mp4Head(SCALE);

  it("splits a stream into its head and timed fragments", () => {
    const stream = joined(head, mp4Fragment(0, [1, 2]), mp4Fragment(SCALE * 10, [3]));
    const track = audioTrackOf(stream, DURATION);
    expect([...(track?.head ?? [])]).toEqual(head);
    expect(track?.segments.map(({ time }) => time)).toEqual([0, 10]);
    expect([...(track?.segments[0]?.bytes ?? [])]).toEqual(mp4Fragment(0, [1, 2]));
  });

  it("finds no track without a time scale or without fragments", () => {
    const noScale = joined(mp4Box("ftyp", [0, 0, 0, 0]), mp4Fragment(0, [1]));
    expect(audioTrackOf(noScale, DURATION)).toBeNull();
    expect(audioTrackOf(joined(head), DURATION)).toBeNull();
  });
});

describe("audioTrackOf", () => {
  it("finds nothing in what is not audio", () => {
    expect(audioTrackOf(new Uint8Array(100), DURATION)).toBeNull();
  });
});
