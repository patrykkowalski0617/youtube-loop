const SOFTNESS = 2;

export function heardDirection(scores: Float64Array): Float64Array {
  const odds = scores.map((score) => Math.exp(score / SOFTNESS));
  const length = Math.hypot(...odds);
  return odds.map((value) => value / length);
}
