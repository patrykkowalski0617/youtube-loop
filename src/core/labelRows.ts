const LABEL_GAP_PX = 3;

export interface LabelSpan {
  center: number;
  width: number;
}

export function labelRows(spans: LabelSpan[], maxRows: number): (number | null)[] {
  const rowEnds: number[] = [];
  return spans.map(({ center, width }) => {
    const start = center - width / 2;
    let row = rowEnds.findIndex((end) => end + LABEL_GAP_PX <= start);
    if (row === -1) row = rowEnds.length;
    if (row >= maxRows) return null;
    rowEnds[row] = start + width;
    return row;
  });
}
