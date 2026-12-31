interface RestingSpace {
  below: number;
  height: number;
  viewport: number;
  clearance: number;
  gap: number;
}

export const restingTop = ({ below, height, viewport, clearance, gap }: RestingSpace): number =>
  Math.max(gap, Math.min(below + gap, viewport - clearance - height));
