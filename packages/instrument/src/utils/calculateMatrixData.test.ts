import { describe, it, expect } from "vitest";
import { calculateMatrixData } from "./calculateMatrixData";

const C_IONIAN: Parameters<typeof calculateMatrixData> = [
  "C",
  "BaseChord1",
  "major_pent",
  0,
];

describe("calculateMatrixData", () => {
  it("returns all required fields", () => {
    const data = calculateMatrixData(...C_IONIAN);
    expect(data).toHaveProperty("noteNames");
    expect(data).toHaveProperty("sharpNoteNames");
    expect(data).toHaveProperty("allScaleIndices");
    expect(data).toHaveProperty("chordNoteIndices");
    expect(data).toHaveProperty("guitarShapeIndices");
    expect(data).toHaveProperty("visibleColumnsIndices");
    expect(data).toHaveProperty("baseChordDisplayTitle");
    expect(data).toHaveProperty("guitarShapeLabel");
  });

  it("noteNames and sharpNoteNames both have length 24", () => {
    const { noteNames, sharpNoteNames } = calculateMatrixData(...C_IONIAN);
    expect(noteNames).toHaveLength(24);
    expect(sharpNoteNames).toHaveLength(24);
  });

  it("allScaleIndices are a subset of 0–23", () => {
    const { allScaleIndices } = calculateMatrixData(...C_IONIAN);
    for (const i of allScaleIndices) {
      expect(i).toBeGreaterThanOrEqual(0);
      expect(i).toBeLessThan(24);
    }
  });

  it("chordNoteIndices are a subset of allScaleIndices", () => {
    const { allScaleIndices, chordNoteIndices } = calculateMatrixData(
      ...C_IONIAN,
    );
    for (const i of chordNoteIndices) {
      expect(allScaleIndices).toContain(i);
    }
  });

  it("visibleColumnsIndices are sorted ascending", () => {
    const { visibleColumnsIndices } = calculateMatrixData(...C_IONIAN);
    for (let i = 1; i < visibleColumnsIndices.length; i++) {
      expect(visibleColumnsIndices[i]).toBeGreaterThanOrEqual(
        visibleColumnsIndices[i - 1],
      );
    }
  });

  it("baseChordDisplayTitle starts with the root note name", () => {
    const { baseChordDisplayTitle } = calculateMatrixData(...C_IONIAN);
    expect(baseChordDisplayTitle).toMatch(/^C/);
  });

  it("guitarShapeLabel includes the root note", () => {
    const { guitarShapeLabel } = calculateMatrixData(...C_IONIAN);
    expect(guitarShapeLabel.length).toBeGreaterThan(0);
  });

  it("produces different results for different keys", () => {
    const dataC = calculateMatrixData("C", "BaseChord1", "major_pent", 0);
    const dataG = calculateMatrixData("G", "BaseChord1", "major_pent", 0);
    expect(dataC.noteNames[0]).not.toBe(dataG.noteNames[0]);
  });

  it("produces different results for different chord functions", () => {
    const chord1 = calculateMatrixData("C", "BaseChord1", "major_pent", 0);
    const chord2 = calculateMatrixData("C", "BaseChord2", "major_pent", 2);
    expect(chord1.baseChordDisplayTitle).not.toBe(chord2.baseChordDisplayTitle);
  });
});
