import { describe, expect, it } from "vitest";

import { type ChordFamily, type ChordTriad, type FretPoint } from "@/core";

import { heardChordState } from "./heardChordState";
import { songCentres, songKeyAt } from "./songCentres";
import { everyChoice, songChordChoices } from "./songChordChoices";

const DB = 1;
const E = 4;

const songOf = (tonic: number, chords: [number, ChordFamily][]): FretPoint[] =>
  chords.map(([root, family], i) => ({
    id: String(i),
    time: i,
    state: heardChordState({ root, family, seventh: "none" }, tonic),
  }));

const FLAT_SONG = songOf(DB, [
  [1, "major"],
  [3, "minor"],
  [1, "major"],
  [10, "minor"],
  [5, "major"],
  [6, "major"],
  [8, "minor"],
]);

const HEARD: ChordTriad[] = [
  { root: 6, family: "major" },
  { root: 9, family: "major" },
];

const namesOf = (choices: { name: string }[]): string[] => choices.map(({ name }) => name);

describe("songChordChoices", () => {
  it("puts the chords the dial gives the key first, with the dominant of its minor", () => {
    expect(songKeyAt(songCentres(FLAT_SONG, null), 0)).toBe("Db");
    const { inKey } = songChordChoices(FLAT_SONG, "Db", HEARD);
    expect(namesOf(inKey)).toEqual(["Db", "Ebm", "F", "Fm", "Gb", "Ab", "Bbm", "Cdim"]);
  });

  it("adds the chords of the song from outside the key, named as the key is", () => {
    expect(namesOf(songChordChoices(FLAT_SONG, "Db", HEARD).alsoUsed)).toEqual(["Abm"]);
  });

  it("tells which chord leads to the relative minor", () => {
    const { inKey } = songChordChoices(FLAT_SONG, "Db", HEARD);
    expect(namesOf(inKey.filter(({ leadsToMinor }) => leadsToMinor))).toEqual(["F"]);
  });

  it("names every chord with flats in a flat key and with sharps in a sharp one", () => {
    const flat = everyChoice(songChordChoices(FLAT_SONG, "Db", HEARD));
    const sharp = everyChoice(songChordChoices(songOf(E, [[E, "major"]]), "E", []));
    expect(namesOf(flat).filter((name) => name.includes("#"))).toEqual([]);
    expect(namesOf(sharp).filter((name) => name.slice(1, 2) === "b")).toEqual([]);
    expect(new Set(namesOf(flat)).size).toBe(36);
  });

  it("marks the chords heard in the bar and offers the ones from outside the song apart", () => {
    const { inKey, alsoLikely, others } = songChordChoices(FLAT_SONG, "Db", HEARD);
    expect(namesOf(inKey.filter(({ isLikely }) => isLikely))).toEqual(["Gb"]);
    expect(namesOf(alsoLikely)).toEqual(["A"]);
    expect(namesOf(others)).not.toContain("A");
  });
});
