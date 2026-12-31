import { DIAL_GEOMETRY } from "../../geometry";

const { note } = DIAL_GEOMETRY;

export const NOTE_RING_DIAMETER = (note.radius + note.diameter / 2) * 2;

export const NOTE_RING_INNER_RADIUS = note.radius - note.diameter / 2;

export const NOTE_ORBIT = {
  $radius: note.radius,
  $diameter: note.diameter,
};

export const MUTED_NOTE_OPACITY = 0;
