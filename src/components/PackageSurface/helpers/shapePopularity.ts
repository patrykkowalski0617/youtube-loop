import { type GuitarShapeDataKey } from "@patryk/instrument/theory";

const RARELY_PLAYED = 10;

const POPULARITY: Partial<Record<GuitarShapeDataKey, number>> = {
  minor_pent: 100,
  major_pent: 90,
  aeolian: 85,
  ionian: 80,
  dorian: 75,
  mixolydian: 72,
  dominant: 70,
  m7: 68,
  M7: 66,
  harmonic: 60,
  phrygian: 50,
  lydian: 48,
  dim7: 45,
  m7b5: 42,
  phrygian_dominant: 40,
  m9: 38,
  M9: 36,
  melodic: 35,
  M_add9: 34,
  m_add9: 33,
  _6: 32,
  _69: 30,
  locrian: 30,
  alt: 28,
  "7b9": 26,
  lydian_dominant: 25,
  halfWhole: 24,
  m_M6: 22,
  m_M7: 18,
};

export const popularityOf = (shapeKey: GuitarShapeDataKey): number =>
  POPULARITY[shapeKey] ?? RARELY_PLAYED;
