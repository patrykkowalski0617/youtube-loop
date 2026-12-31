import { DEGREES_PER_POSITION } from "./constants";

interface DialBand {
  diameter: number;
  radius: number;
}

export interface DialGeometry {
  gap: number;
  center: DialBand;
  note: DialBand;
  chord: DialBand;
  indexRadius: number;
}

const HUB_UNITS = 0.219;
const NOTE_UNITS = 0.088;
const GAP_UNITS = 0.028;
const CHIP_CLEARANCE_UNITS = 0.012;
const RIM = 0.5;

const NEIGHBOUR_SPAN =
  2 * Math.sin((DEGREES_PER_POSITION / 2) * (Math.PI / 180));

/** @internal */
export const getDialGeometry = (): DialGeometry => {
  const chipUnits =
    (NEIGHBOUR_SPAN * (HUB_UNITS / 2 + 2 * GAP_UNITS + NOTE_UNITS) -
      CHIP_CLEARANCE_UNITS) /
    (1 - NEIGHBOUR_SPAN / 2);

  const usedRadius =
    HUB_UNITS / 2 + GAP_UNITS + NOTE_UNITS + GAP_UNITS + chipUnits + GAP_UNITS;
  const scale = RIM / usedRadius;

  const gap = GAP_UNITS * scale;
  const hubDiameter = HUB_UNITS * scale;
  const noteDiameter = NOTE_UNITS * scale;
  const chipDiameter = chipUnits * scale;

  const noteRadius = hubDiameter / 2 + gap + noteDiameter / 2;
  const chordRadius = noteRadius + noteDiameter / 2 + gap + chipDiameter / 2;

  return {
    gap,
    center: { diameter: hubDiameter, radius: 0 },
    note: { diameter: noteDiameter, radius: noteRadius },
    chord: { diameter: chipDiameter, radius: chordRadius },
    indexRadius: noteRadius + noteDiameter / 2 + gap / 2,
  };
};

export const DIAL_GEOMETRY = getDialGeometry();

export const DIAL_SIZE_VAR = "--dial-size";

export const ofDial = (ratio: number) =>
  `calc(var(${DIAL_SIZE_VAR}) * ${ratio})`;

export const GROOVE_DIAMETERS = [DIAL_GEOMETRY.chord.radius * 2];
