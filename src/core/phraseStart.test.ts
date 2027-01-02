import { describe, expect, it } from "vitest";

import { samplesIn, TEST_RATE, tone } from "@/testing/signals";
import { evenTimes, timedChord } from "@/testing/songs";

import { heardRows } from "./phraseStart";

const BAR = 0.25;
const LEAD_BARS = 2;
const PHRASE_BARS = 8;
const PHRASES = 4;
const BARS = evenTimes(LEAD_BARS + PHRASES * PHRASE_BARS + 1, BAR);

describe("heardRows", () => {
  it("finds the bar where phrases start, after an opening of two bars", () => {
    const samples = new Float32Array(samplesIn(BARS.length * BAR));
    samples.set(tone(3000, LEAD_BARS * BAR));
    for (let phrase = 0; phrase < PHRASES; phrase++) {
      const start = (LEAD_BARS + phrase * PHRASE_BARS) * BAR;
      samples.set(tone(phrase % 2 ? 1000 : 100, PHRASE_BARS * BAR), samplesIn(start));
    }
    const roots = [0, 9, 5, 7];
    const chords = BARS.map((time, bar) =>
      timedChord(time, time + BAR, roots[(bar + 2) % roots.length] ?? 0),
    );
    const { phrase, rows } = heardRows(samples, TEST_RATE, BARS, chords);
    expect(phrase).toBe(LEAD_BARS * BAR);
    const starts = evenTimes(PHRASES, PHRASE_BARS, LEAD_BARS).map((bar) => bar * BAR);
    expect(rows).toEqual(expect.arrayContaining(starts));
  });
});
