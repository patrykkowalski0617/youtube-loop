export interface BeamVariation {
  intensity: number;
  spread: number;
}

const GOLDEN_STEP = 0.6180339887;

const between = (min: number, max: number, at: number) =>
  min + (max - min) * at;

const wobble = (slot: number, seed: number) =>
  ((slot + 1) * GOLDEN_STEP + seed) % 1;

export const beamVariation = (slot: number): BeamVariation => ({
  intensity: between(0.62, 1, wobble(slot, 0)),
  spread: between(0.82, 1.18, wobble(slot, 0.37)),
});
