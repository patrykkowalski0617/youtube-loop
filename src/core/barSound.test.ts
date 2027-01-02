import { describe, expect, it } from "vitest";

import { samplesIn, TEST_RATE, tone } from "@/testing/signals";
import { evenTimes } from "@/testing/songs";

import { barSounds, soundChanges } from "./barSound";

const BARS = evenTimes(13, 0.25);
const CHANGE_AT = 6;

describe("soundChanges", () => {
  it("is largest where the song starts to sound different", () => {
    const samples = tone(100, 3);
    samples.set(tone(3000, 1.5), samplesIn(1.5));
    const changes = soundChanges(barSounds(samples, TEST_RATE, BARS), 2);
    expect(changes).toHaveLength(BARS.length - 1);
    expect(changes.indexOf(Math.max(...changes))).toBe(CHANGE_AT);
    expect(changes[3]).toBeLessThan((changes[CHANGE_AT] ?? 0) / 10);
  });

  it("does not judge bars with too little sound around them", () => {
    const changes = soundChanges(barSounds(tone(100, 3), TEST_RATE, BARS), 4);
    expect(changes.slice(0, 4)).toEqual([0, 0, 0, 0]);
  });
});

describe("barSounds", () => {
  it("drops bars beyond the end of the recording", () => {
    expect(barSounds(tone(100, 1), TEST_RATE, BARS)).toHaveLength(4);
  });
});
