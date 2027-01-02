export interface DockItem {
  centre: number;
  width: number;
  height: number;
}

export interface DockRoom {
  width: number;
  height: number;
  edge: number;
  gap: number;
}

export interface DockSpot {
  left: number;
  lift: number;
}

interface Cluster {
  members: number[];
  offsets: number;
  wanted: number;
  span: number;
}

const clamp = (value: number, min: number, max: number): number =>
  Math.min(Math.max(value, min), Math.max(min, max));

function arrangeRow(items: readonly DockItem[], room: DockRoom): number[] {
  const place = (left: number, span: number): number =>
    clamp(left, room.edge, room.width - room.edge - span);
  const alone = items.map((item) => place(item.centre - item.width / 2, item.width));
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

const widthOf = (items: readonly DockItem[], row: readonly number[], gap: number): number =>
  row.reduce((sum, index) => sum + (items[index]?.width ?? 0) + gap, -gap);

function rowsOf(items: readonly DockItem[], room: DockRoom): number[][] {
  const rows: number[][] = [];
  items.forEach((_, index) => {
    const row = rows.find(
      (members) => widthOf(items, [...members, index], room.gap) <= room.width - 2 * room.edge,
    );
    if (row) row.push(index);
    else rows.push([index]);
  });
  return rows;
}

export function arrangeDocked(items: readonly DockItem[], room: DockRoom): DockSpot[] {
  const spots: DockSpot[] = items.map(() => ({ left: 0, lift: 0 }));
  const placed: number[] = [];
  const liftOver = (left: number, item: DockItem): number => {
    const tops = placed.flatMap((index) => {
      const below = items[index];
      const spot = spots[index];
      if (!below || !spot) return [];
      const apart =
        left >= spot.left + below.width + room.gap || spot.left >= left + item.width + room.gap;
      return apart ? [] : [spot.lift + below.height + room.gap];
    });
    return clamp(Math.max(0, ...tops), 0, room.height - item.height);
  };
  for (const row of rowsOf(items, room)) {
    const members = row.flatMap((index) => items[index] ?? []);
    const lefts = arrangeRow(members, room);
    const raised = members.map((item, at) => ({
      left: lefts[at] ?? 0,
      lift: liftOver(lefts[at] ?? 0, item),
    }));
    row.forEach((index, at) => {
      spots[index] = raised[at] ?? { left: 0, lift: 0 };
    });
    placed.push(...row);
  }
  return spots;
}

function isCrowded(items: readonly DockItem[], room: DockRoom): boolean {
  const spots = arrangeDocked(items, room);
  const boxes = items.map((item, at) => ({ ...item, ...(spots[at] ?? { left: 0, lift: 0 }) }));
  return boxes.some(
    (box, at) =>
      box.lift + box.height > room.height ||
      boxes
        .slice(at + 1)
        .some(
          (other) =>
            box.left < other.left + other.width &&
            other.left < box.left + box.width &&
            box.lift < other.lift + other.height &&
            other.lift < box.lift + box.height,
        ),
  );
}

export function yieldingToFit<Id>(
  items: readonly (DockItem & { id: Id })[],
  room: DockRoom,
  yields: readonly Id[],
): Id[] {
  const gone: Id[] = [];
  let kept = items;
  for (const id of yields) {
    if (!isCrowded(kept, room)) break;
    if (!kept.some((item) => item.id === id)) continue;
    gone.push(id);
    kept = kept.filter((item) => item.id !== id);
  }
  return gone;
}
