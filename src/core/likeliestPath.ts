export function indexOfLargest(values: ArrayLike<number>): number {
  let best = 0;
  for (let i = 1; i < values.length; i++) if ((values[i] ?? 0) > (values[best] ?? 0)) best = i;
  return best;
}

export function likeliestPath(
  gains: Float64Array[],
  scoreAfterChange: (best: number, step: number) => number,
): number[] {
  let scores = new Float64Array(gains[0]?.length ?? 0);
  const origins = gains.map((gain, step) => {
    const top = indexOfLargest(scores);
    const changed = scoreAfterChange(scores[top] ?? 0, step);
    const origin = Int16Array.from(scores, (score, i) => (score >= changed ? i : top));
    scores = scores.map((score, i) => Math.max(score, changed) + (gain[i] ?? 0));
    return origin;
  });
  let state = indexOfLargest(scores);
  const path: number[] = [];
  for (const origin of origins.reverse()) {
    path.push(state);
    state = origin[state] ?? 0;
  }
  return path.reverse();
}
