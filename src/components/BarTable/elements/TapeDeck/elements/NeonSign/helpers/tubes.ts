interface Glyph {
  width: number;
  bend: string;
}

export interface Tube {
  x: number;
  bend: string;
}

export const TUBE_HEIGHT = 16;

const BETWEEN = 3.6;
const SPACE = 5;

const GLYPHS: Record<string, Glyph> = {
  A: { width: 10, bend: "M.3 16L4 1.2Q5 -1 6 1.2L9.7 16M3.4 11H6.6" },
  C: {
    width: 8.5,
    bend: "M8.5 3.5C8 1.2 6.6 0 4.6 0C2 0 .5 1.8 .5 4.5V11.5C.5 14.2 2 16 4.6 16C6.6 16 8 14.8 8.5 12.5",
  },
  E: { width: 8, bend: "M8 0H2Q.5 0 .5 1.5V14.5Q.5 16 2 16H8M3 8H7" },
  G: {
    width: 9.5,
    bend: "M8.7 3.5C8.2 1.2 6.8 0 4.8 0C2 0 .5 1.8 .5 4.5V11.5C.5 14.2 2 16 4.8 16C7.5 16 9 14.2 9 11.5V9H5.5",
  },
  H: { width: 9, bend: "M.5 0V16M8.5 0V16M3 8H6" },
  I: { width: 1, bend: "M.5 0V16" },
  L: { width: 7, bend: "M.5 0V14.5Q.5 16 2 16H7" },
  Ł: { width: 8, bend: "M2 0V14.5Q2 16 3.5 16H8M0 9.5L5 6.5" },
  M: { width: 11, bend: "M.5 16V1.2Q.5 -.5 1.5 1L5.5 9L9.5 1Q10.5 -.5 10.5 1.2V16" },
  N: { width: 9.5, bend: "M.5 16V1Q.5 -.6 1.5 1L8 15Q9 16.6 9 15V0" },
  O: {
    width: 10,
    bend: "M6 16C8.300 15.700 9.500 14 9.500 11.500V4.500C9.500 1.800 7.800 0 5 0C2.200 0 .5 1.800 .5 4.500V11.500C.5 14 1.700 15.700 4 16",
  },
  R: {
    width: 9,
    bend: "M.5 16V1.500Q.5 0 2 0H5C7.300 0 8.500 1.600 8.500 4C8.500 6.400 7.300 8 5 8H3M5.800 8L8.700 16",
  },
  S: {
    width: 9,
    bend: "M8.500 3C8 1 6.500 0 4.500 0C2 0 .5 1.500 .5 3.800C.5 6.500 2.500 7.300 4.500 8C7 8.800 8.500 9.800 8.500 12.200C8.500 14.500 7 16 4.500 16C2.200 16 .7 15 .3 13",
  },
  T: { width: 9, bend: "M0 0H9M4.500 2.500V16" },
  U: { width: 9, bend: "M.5 0V11.500C.5 14.200 2 16 4.500 16C7 16 8.500 14.200 8.500 11.500V0" },
  W: {
    width: 13,
    bend: "M0 0L3 14.800Q3.500 16.500 4 14.800L6.500 4L9 14.800Q9.500 16.500 10 14.800L13 0",
  },
};

export function bentTubes(text: string): { tubes: Tube[]; width: number } {
  const tubes: Tube[] = [];
  let x = 0;
  for (const letter of text.toUpperCase()) {
    const glyph = GLYPHS[letter];
    if (glyph) tubes.push({ x, bend: glyph.bend });
    x += (glyph?.width ?? SPACE) + BETWEEN;
  }
  return { tubes, width: Math.max(0, x - BETWEEN) };
}
