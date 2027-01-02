import { describe, expect, it } from "vitest";

import { ebml, element, webmCluster, webmHead } from "@/testing/streams";

import { declaredSeconds, webmTrack } from "./webmAudio";

const DURATION = 60;
const joined = (...parts: number[][]): Uint8Array => Uint8Array.from(parts.flat());

describe("webmTrack", () => {
  const head = webmHead(DURATION);

  it("splits a stream into its head and timed segments", () => {
    const track = webmTrack(joined(head, webmCluster(0, [1]), webmCluster(5000, [2])));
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
    const segments = webmTrack(stream)?.segments ?? [];
    expect(segments.map(({ time }) => time)).toEqual([0, 5]);
    expect([...(segments[1]?.bytes ?? [])]).toEqual(webmCluster(5000, [2, 3, 4]));
  });

  it("reads a time scale of two milliseconds", () => {
    const scaled = [...ebml(), ...element([0x2a, 0xd7, 0xb1], [0x1e, 0x84, 0x80])];
    const time = webmTrack(joined(scaled, webmCluster(1000, [1])))?.segments[0]?.time;
    expect(time).toBe(2);
  });

  it("finds no track in a head alone", () => {
    expect(webmTrack(joined(head))).toBeNull();
  });
});

describe("declaredSeconds", () => {
  it("reads how long a stream says it is", () => {
    expect(declaredSeconds(joined(webmHead(DURATION)))).toBe(DURATION);
  });

  it("knows nothing of a stream that does not say", () => {
    expect(declaredSeconds(joined(ebml()))).toBeNull();
  });
});
