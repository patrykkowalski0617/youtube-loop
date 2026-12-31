export interface BoxPosition {
  boxName: string;
  baseFretIndex: number;
}

export const BOX_POSITIONS: BoxPosition[] = [
  { boxName: "C", baseFretIndex: 8 },
  { boxName: "B", baseFretIndex: 7 },
  { boxName: "A", baseFretIndex: 5 },
  { boxName: "G", baseFretIndex: 3 },
  { boxName: "F", baseFretIndex: 1 },
  { boxName: "E", baseFretIndex: 0 },
  { boxName: "D", baseFretIndex: 10 },
  { boxName: "C#", baseFretIndex: 9 },
  { boxName: "D#", baseFretIndex: 11 },
  { boxName: "F#", baseFretIndex: 2 },
  { boxName: "G#", baseFretIndex: 4 },
  { boxName: "A#", baseFretIndex: 6 },
];
