import {
  type FretboardState,
  type HeardChord,
  majorTonicOf,
  withDetectedPoints,
  withoutRepeats,
} from "../core";

import { isCurrent, report, reportFailure, songOf } from "./hearing";
import { commitMarks } from "./marks";
import { playerState } from "./store";

export type ChordPlacer = (chord: HeardChord, songTonic: number) => FretboardState;

export async function findMusic(placed: ChordPlacer): Promise<void> {
  const { videoId, beatTask } = playerState();
  if (!videoId || beatTask.kind === "working") return;
  try {
    const song = await songOf(videoId);
    if (!song || !isCurrent(videoId)) return;
    const { settings } = playerState();
    const grid = song.grid ?? settings.grid;
    const tonic = majorTonicOf(song.chords);
    const detected = withoutRepeats(
      song.chords.map(({ start, chord, notes }) => ({
        time: start,
        state: placed(chord, tonic),
        heard: notes,
      })),
    );
    const points = detected.length
      ? withDetectedPoints(settings.points, detected)
      : settings.points;
    commitMarks({ grid, points, rowStarts: [] }, true);
    if (!detected.length) throw new Error("no-chords");
    report({ kind: "idle" });
  } catch (error) {
    if (isCurrent(videoId)) reportFailure(error);
  }
}

export function markRowStart(time: number): void {
  const { rowStarts } = playerState();
  if (!rowStarts.includes(time)) commitMarks({ rowStarts: [...rowStarts, time] }, false);
}

export function forgetFailure(): void {
  if (playerState().beatTask.kind === "failed") report({ kind: "idle" });
}
