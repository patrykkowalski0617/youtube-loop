import { UNIFIED_MUSIC_KEYS } from "@patryk/instrument/theory";

import { classOfChord, type FretboardState, type FretPoint, type ShapeChoice } from "@/core";

import { withShape } from "./boardEdits";
import { musicKeyOf } from "./boardState";
import { chordSoundOf } from "./chordSound";

const PITCH_COUNT = 12;

const classOfState = (state: FretboardState | null): number | null => {
  const sound = chordSoundOf(state);
  return sound && classOfChord(sound);
};

const keyOffsetOf = ({ musicKey }: FretboardState): number => {
  const key = musicKeyOf(musicKey);
  return key ? UNIFIED_MUSIC_KEYS[key].semitonOffsetFromC : 0;
};

function withShapeFrom(
  state: FretboardState,
  source: FretboardState,
  { shapeKey, offset }: ShapeChoice,
): FretboardState {
  const moved = offset + keyOffsetOf(source) - keyOffsetOf(state) + PITCH_COUNT;
  return withShape(state, shapeKey, moved % PITCH_COUNT);
}

export function withSongShape(points: FretPoint[], state: FretboardState): FretboardState {
  const wanted = classOfState(state);
  const known = points.find((point) => point.state?.shape && classOfState(point.state) === wanted);
  return known?.state?.shape ? withShapeFrom(state, known.state, known.state.shape) : state;
}

export function withShapeEverywhere(
  points: FretPoint[],
  source: FretboardState,
  shape: ShapeChoice,
): FretPoint[] {
  const wanted = classOfState(source);
  return points.map((point) =>
    point.state && classOfState(point.state) === wanted
      ? { ...point, state: withShapeFrom(point.state, source, shape) }
      : point,
  );
}
