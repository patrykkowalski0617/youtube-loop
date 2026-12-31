export interface DockItem {
  centre: number;
  width: number;
}

export interface DockRoom {
  width: number;
  edge: number;
  gap: number;
}

interface Cluster {
  members: number[];
  offsets: number;
  wanted: number;
  span: number;
}

const clamp = (value: number, min: number, max: number): number =>
  Math.min(Math.max(value, min), Math.max(min, max));

export function arrangeDocked(items: readonly DockItem[], room: DockRoom): number[] {
  const place = (left: number, span: number): number =>
    clamp(left, room.edge, room.width - room.edge - span);
  const alone = items.map((item) => place(item.centre - item.width / 2, item.width));
  const needed = items.reduce((sum, item) => sum + item.width + room.gap, -room.gap);
  if (needed > room.width - 2 * room.edge) return alone;
  const order = items.map((_, index) => index).sort((a, b) => centreOf(a) - centreOf(b));
  function centreOf(index: number): number {
    return items[index]?.centre ?? 0;
  }
  const leftOf = (cluster: Cluster): number =>
    place((cluster.wanted - cluster.offsets) / cluster.members.length, cluster.span);
  const clusters: Cluster[] = [];
  for (const index of order) {
    let cluster: Cluster = {
      members: [index],
      offsets: 0,
      wanted: alone[index] ?? 0,
      span: items[index]?.width ?? 0,
    };
    let previous = clusters.at(-1);
    while (previous && leftOf(previous) + previous.span + room.gap > leftOf(cluster)) {
      const shift = previous.span + room.gap;
      cluster = {
        members: [...previous.members, ...cluster.members],
        offsets: previous.offsets + cluster.offsets + shift * cluster.members.length,
        wanted: previous.wanted + cluster.wanted,
        span: shift + cluster.span,
      };
      clusters.pop();
      previous = clusters.at(-1);
    }
    clusters.push(cluster);
  }
  const lefts = [...alone];
  for (const cluster of clusters) {
    let left = leftOf(cluster);
    for (const index of cluster.members) {
      lefts[index] = left;
      left += (items[index]?.width ?? 0) + room.gap;
    }
  }
  return lefts;
}
